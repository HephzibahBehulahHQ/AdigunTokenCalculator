import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createServer} from 'vite';
import {chromium} from 'playwright-core';
import {formatNumber} from '../src/format.js';
import {SIGNED_DC_COPY} from '../src/signed-dc-copy.js';
const executablePath=process.env.PRODUCT_TEST_CHROMIUM||chromium.executablePath();
test('one DC editor switches signed conventions without changing passive drafts or duplicating controls',{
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
    await page.goto(server.resolvedUrls.local[0]+'#/fundamentals-ohm-current');
    await page.locator('#language').selectOption(locale);
    await page.locator('.dc-tabs button').last().click();
    const root=page.locator('#dc-circuit'),reference=page.locator('#dc-reference-mode'),pair=page.locator('#dc-known-pair'),actions=root.locator('.dc-actions button');
    assert.equal(await reference.count(),1);assert.equal(await pair.count(),1);assert.equal(await reference.inputValue(),'magnitude');
    await actions.nth(2).click();assert.equal(await root.locator('[data-dc-result=I] dd').innerText(),'4');
    await reference.selectOption('signed');
    assert.equal(await pair.locator('option[value=RP]').evaluate(option=>option.disabled),true);
    await pair.focus();await pair.press('End');assert.equal(await pair.inputValue(),'IP','Keyboard navigation must skip the disabled RP option');
    assert.equal(await root.locator('#dc-model-scope').innerText(),SIGNED_DC_COPY[locale].signedScope);
    assert.equal(await page.locator('#panel > form').isVisible(),false);
    const calculate=async(known,inputs)=>{
     await pair.selectOption(known);
     for(const[key,value]of Object.entries(inputs))await root.locator('[name=dc'+key+']').fill(String(value));
     await root.locator('[name=dc'+Object.keys(inputs).at(-1)+']').press('Enter');
    };
    for(const[known,inputs,result,expected]of[
     ['VI',{V:-24,I:-4},'R',6],['IR',{I:-4,R:6},'V',-24],['VR',{V:-24,R:6},'I',-4],
     ['VI',{V:-24,I:4},'P',-96],['VP',{P:-96,V:24},'I',-4],['IP',{P:-96,I:4},'V',-24],
    ]){
     await calculate(known,inputs);
     assert.equal(await root.locator('[data-dc-result='+result+'] dd').innerText(),formatNumber(expected,locale,8,true));
    }
    await reference.selectOption('magnitude');assert.equal(await pair.inputValue(),'VR');
    assert.equal(await root.locator('[name=dcV]').inputValue(),'24');assert.equal(await root.locator('[name=dcR]').inputValue(),'6');
    assert.equal(await root.locator('[data-dc-result=I] dd').innerText(),'4');
    await reference.selectOption('signed');assert.equal(await pair.inputValue(),'IP');assert.equal(await root.locator('[name=dcP]').inputValue(),'-96');
    const nextLocale=locale==='en'?'de':'en';await page.locator('#language').selectOption(nextLocale);assert.equal(await reference.inputValue(),'signed');assert.equal(await root.locator('[name=dcP]').inputValue(),'-96');await page.locator('#language').selectOption(locale);
    await calculate('VR',{V:-24,R:0});assert.equal(await root.locator('[name=dcR]').getAttribute('aria-invalid'),'true');assert.equal(await root.locator('.dc-readouts dd').count(),0);assert.equal(await actions.last().isDisabled(),true);
    await root.locator('[name=dcR]').fill('6');assert.equal(await root.locator('.dc-readouts dd').count(),0);await root.locator('[name=dcR]').press('Enter');assert.equal(await root.locator('[data-dc-result=I] dd').innerText(),formatNumber(-4,locale,8,true));
    await calculate('VI',{V:0,I:0});assert.equal(await root.locator('[data-dc-result=P] dd').innerText(),'0');assert.ok(!(await root.innerText()).includes('Infinity'));
    await calculate('VI',{V:-24,I:4});
    const pending=page.waitForEvent('download');await actions.last().click();const download=await pending,report=JSON.parse(readFileSync(await download.path(),'utf8'));
    assert.equal(report.model,'signed-dc-algebraic');assert.equal(report.referenceConvention,'signed-algebraic');assert.equal(report.P,-96);assert.deepEqual(report.units,{V:'V',I:'A',R:'Ω',P:'W'});assert.equal(report.source,'user-input');
    await page.locator('.dc-tabs button').first().click();assert.equal(await page.locator('#panel > form').isVisible(),true);assert.equal(await page.locator('[name=ohm_current_V]').inputValue(),'24');assert.equal(await root.isVisible(),false);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1));
   }finally{await context.close();}
  }
  assert.deepEqual(errors,[]);
 }finally{await browser?.close();await server.close();}
});
