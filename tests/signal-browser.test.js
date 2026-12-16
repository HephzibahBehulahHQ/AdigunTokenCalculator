import test from 'node:test';import assert from 'node:assert/strict';import {existsSync} from 'node:fs';import {createServer} from 'vite';import {chromium} from 'playwright-core';
const executablePath=process.env.PRODUCT_TEST_CHROMIUM||chromium.executablePath();
test('signal workbench edits real samples/cursor, exports, languages/themes and returns to native math',{skip:!existsSync(executablePath),timeout:90000},async()=>{
 const server=await createServer({logLevel:'silent',server:{host:'127.0.0.1',port:0}});let browser;
 try{await server.listen();const url=server.resolvedUrls.local[0],origin=new URL(url).origin;browser=await chromium.launch({executablePath,headless:true});const page=await browser.newPage(),errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(new URL(r.url()).origin!==origin)external.push(r.url())});await page.goto(url+'#/digital-sampling-rate');
 for(const width of [1440,390]){await page.setViewportSize({width,height:900});for(const locale of ['en','de','yo','pcm']){
 await page.locator('#language').selectOption(locale);await page.locator('[name=waveFrequency]').fill('50');await page.locator('[name=waveSampleRate]').fill('1000');await page.locator('.signal-tabs button').nth(1).click();await page.waitForFunction(()=>document.querySelector('.signal-workbench')?.dataset.rms);
 assert.equal(await page.locator('#panel form').isVisible(),false);assert.equal(await page.locator('.signal-frame [data-sample]').count(),61);
 for(const [waveform,rms]of [['sine',Math.SQRT2],['square',2],['triangle',2/Math.sqrt(3)],['sawtooth',2/Math.sqrt(3)]]){
 await page.locator('[name=signalWaveform]').selectOption(waveform);await page.waitForFunction(expected=>Math.abs(Number(document.querySelector('.signal-workbench').dataset.rms)-expected)<1e-10,rms);
 }
 await page.locator('[name="signal-amplitude"]').fill('4');await page.waitForFunction(()=>Number(document.querySelector('.signal-workbench').dataset.rms)>2.3);await page.locator('[name="signal-offset"]').fill('1');await page.locator('[name=signalCursor]').focus();await page.locator('[name=signalCursor]').press('ArrowRight');assert.match(await page.locator('.signal-workbench output').innerText(),/ms/);
 await page.locator('[name="signal-frequency"]').fill('100');await page.waitForFunction(()=>document.querySelector('[name=waveFrequency]').value==='100');
 const prior=await page.locator('[name=signalCursor]').inputValue();await page.locator('.signal-frame svg').click({position:{x:80,y:60}});assert.notEqual(await page.locator('[name=signalCursor]').inputValue(),prior);await page.locator('#theme').click();await page.waitForTimeout(30);assert.ok(await page.locator('.signal-frame polyline').getAttribute('points'));
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1));
 const d1=page.waitForEvent('download');await page.locator('.signal-actions button').first().click();assert.equal((await d1).suggestedFilename(),'hb-signal-displayed-samples.csv');
 const d2=page.waitForEvent('download');await page.locator('.signal-actions button').nth(1).click();assert.equal((await d2).suggestedFilename(),'hb-signal-model.svg');
 await page.locator('[name="signal-amplitude"]').fill('-1');await page.waitForFunction(()=>!document.querySelector('.signal-workbench').dataset.rms);assert.equal(await page.locator('.signal-actions button').first().isDisabled(),true);assert.equal(await page.locator('.signal-frame polyline').count(),0);
 await page.locator('.signal-tabs button').first().click();assert.ok(await page.locator('#panel form').isVisible());assert.equal(await page.locator('[name=waveFrequency]').inputValue(),'100');await page.locator('#panel button[type=submit]').click();await page.locator('.result:not(.result-error)').waitFor();
 // Re-entering the calculator restores independent controls for the next locale.
 await page.evaluate(()=>{location.hash='#/'});await page.evaluate(()=>{location.hash='#/digital-sampling-rate'});await page.locator('[name=waveFrequency]').waitFor();
 }}assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 }finally{await browser?.close();await server.close()}
});
