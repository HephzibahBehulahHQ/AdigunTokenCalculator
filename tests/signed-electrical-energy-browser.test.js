import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createServer} from 'vite';
import {chromium} from 'playwright-core';
import {formatNumber} from '../src/format.js';
const executablePath=process.env.PRODUCT_TEST_CHROMIUM||chromium.executablePath();
test('existing energy modes support signed net transfer, actual exports and isolated drafts in a fixed four-language editor',{
 skip:!existsSync(executablePath),timeout:90000,
},async()=>{
 const server=await createServer({logLevel:'silent',server:{host:'127.0.0.1',port:0}});
 let browser;
 const errors=[];
 try{
  await server.listen();browser=await chromium.launch({executablePath,headless:true});
  for(const width of[1440,320])for(const locale of['en','de','yo','pcm']){
   const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true});
   try{
    const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
    await page.goto(server.resolvedUrls.local[0]+'#/fundamentals-energy-cost');await page.locator('#language').selectOption(locale);
    const originalPower=await page.locator('[name=energy_cost_P]').inputValue(),mode=page.locator('#electrical-inverse-mode');
    assert.equal(await mode.count(),1);assert.equal(await mode.locator('option').count(),6);
    const input=key=>page.locator('#inverse-'+key),readouts=page.locator('.electrical-inverse-results dd'),actions=page.locator('.electrical-inverse-actions button');
    await mode.selectOption('electrical-work');await input('activePower').fill('-100');await input('durationSeconds').fill('7200');await input('durationSeconds').press('Enter');
    assert.deepEqual(await readouts.allInnerTexts(),[formatNumber(-720000,locale,8,true),formatNumber(-0.2,locale,8,true)]);
    assert.equal(await page.locator('#panel > form').isVisible(),false);
    const pending=page.waitForEvent('download');await actions.last().click();const download=await pending,report=JSON.parse(readFileSync(await download.path(),'utf8'));
    assert.equal(report.model,'electrical-work');assert.deepEqual(report.inputs,{activePower:-100,durationSeconds:7200});assert.equal(report.results.energyJoules/3600,-200);assert.equal(report.resultUnits.energyJoules,'J');assert.equal(report.example,false);
    await mode.selectOption('electrical-power');await input('energyJoules').fill('-720000');await input('durationSeconds').fill('7200');await input('durationSeconds').press('Enter');assert.equal(await readouts.first().innerText(),formatNumber(-100,locale,8,true));
    await mode.selectOption('electrical-duration');await input('energyWattHours').fill('-200');await input('activePower').fill('-100');await input('activePower').press('Enter');assert.deepEqual(await readouts.allInnerTexts(),['2',formatNumber(7200,locale,8,true)]);
    await input('activePower').fill('0');await input('activePower').press('Enter');assert.equal(await input('activePower').getAttribute('aria-invalid'),'true');assert.equal(await actions.last().isDisabled(),true);assert.equal(await readouts.count(),0);
    await input('activePower').fill('100');await input('activePower').press('Enter');assert.equal(await input('energyWattHours').getAttribute('aria-invalid'),'true');assert.equal(await readouts.count(),0);
    await input('energyWattHours').fill('0');await input('energyWattHours').press('Enter');assert.deepEqual(await readouts.allInnerTexts(),['0','0']);
    await mode.selectOption('electrical-work');assert.equal(await input('activePower').inputValue(),'-100');assert.equal(await input('durationSeconds').inputValue(),'7200');
    assert.ok(!(await page.locator('.electrical-inverse-form').innerText()).includes('|'));
    await mode.selectOption('forward');assert.equal(await page.locator('#panel > form').isVisible(),true);assert.equal(await page.locator('[name=energy_cost_P]').inputValue(),originalPower);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1));
   }finally{await context.close();}
  }
  assert.deepEqual(errors,[]);
 }finally{await browser?.close();await server.close();}
});
