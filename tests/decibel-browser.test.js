import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {createServer} from 'vite';
import {chromium} from 'playwright-core';
import {DECIBEL_MODELS, DECIBEL_ROUTES} from '../src/decibel-models.js';
import {formatNumber} from '../src/format.js';

const executablePath = process.env.PRODUCT_TEST_CHROMIUM || chromium.executablePath();
const values = {
  'db-to-power-ratio': 100, 'db-to-voltage-ratio': 10,
  'dbm-to-milliwatts': .001, 'milliwatts-to-dbm': -30,
  'pressure-to-spl': 93.97940008672037, 'spl-to-pressure': 20e-6,
};

test('six real decibel modes calculate, export and invalidate in the existing fixed four-language editor', {
  skip: !existsSync(executablePath), timeout: 90000,
}, async () => {
  const server = await createServer({logLevel: 'silent', server: {host: '127.0.0.1', port: 0}});
  let browser, exported = 0;
  const errors = [];
  try {
    await server.listen();
    browser = await chromium.launch({executablePath, headless: true});
    for (const width of [1440, 320]) {
      for (const locale of ['en', 'de', 'yo', 'pcm']) {
        // Chromium blocks the eleventh rapid download in one page. Give each
        // independent locale/viewport case its own session, with six exports.
        // Keep real clicks, all 48 downloaded files and browser protections.
        const context = await browser.newContext({viewport: {width, height: 900}});
        try {
          const page = await context.newPage(), navigations = [];
          page.on('pageerror', error => errors.push(error.message));
          page.on('framenavigated', frame => {
            if (frame === page.mainFrame()) navigations.push(frame.url());
          });
          for (const [key, ids] of Object.entries(DECIBEL_ROUTES)) {
            await page.goto(server.resolvedUrls.local[0] + '#/' + key);
            await page.locator('#language').selectOption(locale);
            for (const id of ids) {
              const model = DECIBEL_MODELS[id];
              await page.locator('#electrical-inverse-mode').selectOption(id);
              assert.equal(await page.locator('#electrical-inverse-mode').count(), 1);
              assert.equal(await page.locator('#panel > form').isVisible(), false);
              const field = model.fields[0], input = page.locator('#inverse-' + field.key);
              await input.fill(String(model.example[field.key]));
              await input.press('Enter');
              assert.equal(await page.locator('.electrical-inverse-results dd').first().innerText(), formatNumber(values[id], locale, 8, true));
              assert.ok(!(await input.locator('..').innerText()).includes('|'));
              assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && document.documentElement.scrollHeight <= innerHeight + 1));
              const pending = page.waitForEvent('download').then(download => ({download}), error => ({error}));
              let report;
              try {
                await page.locator('.electrical-inverse-actions button').last().click();
                const event = await pending;
                if (event.error) throw event.error;
                report = JSON.parse(readFileSync(await event.download.path(), 'utf8'));
              } catch (error) {
                const snapshot = await page.evaluate(() => {
                  const button = [...document.querySelectorAll('.electrical-inverse-actions button')].at(-1);
                  const rect = button?.getBoundingClientRect();
                  const hit = rect ? document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2) : null;
                  return {
                    mode: document.querySelector('#electrical-inverse-mode')?.value,
                    readouts: document.querySelectorAll('.electrical-inverse-results dd').length,
                    button: button ? {text: button.textContent, disabled: button.disabled, rect: {x: rect.x, y: rect.y, width: rect.width, height: rect.height}} : null,
                    hit: hit ? {tag: hit.tagName, className: hit.className} : null,
                    dialogs: [...document.querySelectorAll('dialog[open]')].map(dialog => ({id: dialog.id, className: dialog.className, text: dialog.textContent.slice(0, 160)})),
                  };
                }).catch(diagnosticError => ({snapshotError: diagnosticError.message}));
                throw new Error('Decibel export failed ' + JSON.stringify({id, locale, width, navigations, snapshot}), {cause: error});
              }
              assert.equal(report.model, id);
              assert.equal(report.inputUnits[field.key], field.unit);
              assert.equal(report.resultUnits[model.outputs[0].key], model.outputs[0].unit);
              exported++;
              await input.fill('');
              assert.equal(await page.locator('.electrical-inverse-results dd').count(), 0);
              assert.equal(await page.locator('.electrical-inverse-actions button').last().isDisabled(), true);
            }
          }
        } finally {
          await context.close();
        }
      }
    }
    assert.equal(exported, 48, 'Every model, language and viewport must produce a real JSON download');
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await server.close();
  }
});
