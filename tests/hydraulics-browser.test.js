import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {createServer} from 'vite';
import {chromium} from 'playwright-core';
import {formatNumber} from '../src/format.js';
const executablePath=process.env.PRODUCT_TEST_CHROMIUM||chromium.executablePath();
test('native hydraulic forms work in four locales on desktop/mobile without external requests',{skip:!existsSync(executablePath),timeout:90000},async()=>{
 const server=await createServer({logLevel:'silent',server:{host:'127.0.0.1',port:0}});let browser;
 try{
  await server.listen();const url=server.resolvedUrls.local[0],origin=new URL(url).origin;
  browser=await chromium.launch({executablePath,headless:true});const page=await browser.newPage();const errors=[],external=[];
  page.on('pageerror',error=>errors.push(error.message));page.on('request',request=>{if(new URL(request.url()).origin!==origin)external.push(request.url())});
  await page.goto(url+'#/hydraulics-reynolds');await page.locator('#panel[data-tool-key="hydraulics-reynolds"]').waitFor();
  for(const width of [1440,390]){
   await page.setViewportSize({width,height:900});
   for(const locale of ['en','de','yo','pcm']){
    await page.locator('#language').selectOption(locale);
    for(const [key,input,expected] of [
     ['hydraulics-reynolds',{fluidDensityKgM3:'1000',fluidSpeedMS:'1',characteristicDiameterM:'0.1',dynamicViscosityPaS:'0.001'},100000],
     ['hydraulics-darcy-head-loss',{darcyFrictionFactor:'0.02',pipeLengthM:'10',pipeDiameterM:'0.1',fluidSpeedMS:'2'},0.4078864851911713],
     ['hydraulics-static-pressure',{staticDensityKgM3:'1000',staticDepthM:'10'},98066.5],
     ['hydraulics-pipe-flow',{pipeFlowM3S:'0.01',flowPipeDiameterM:'0.1'},[Math.PI/400,4/Math.PI]],
    ]){
     await page.evaluate(key=>{location.hash='#/'+key},key);await page.locator('#panel[data-tool-key="'+key+'"]').waitFor();
     for(const [name,value] of Object.entries(input))await page.locator('[name="'+name+'"]').fill(value);
     assert.deepEqual(await page.locator('#panel form').evaluate(form=>Array.from(form.elements).filter(e=>e.name&&!e.checkValidity()).map(e=>({name:e.name,value:e.value,error:e.validationMessage}))),[],key+' '+locale);
     await page.locator('#panel button[type="submit"]').click();
     await page.locator('.result:not(.result-error)').waitFor();
     assert.deepEqual(await page.locator('.result-row strong').allInnerTexts(),(Array.isArray(expected)?expected:[expected]).map(value=>formatNumber(value,locale,3,true)));
     assert.ok(await page.locator('#panel form').evaluate(form=>Array.from(form.elements).filter(e=>e.name).every(e=>e.labels?.[0]?.textContent.trim())));
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    }
   }
  }
  await page.locator('#language').selectOption('en');
  await page.evaluate(()=>{location.hash='#/hydraulics-darcy-head-loss'});await page.locator('#panel[data-tool-key="hydraulics-darcy-head-loss"]').waitFor();
  for(const [name,value] of Object.entries({darcyFrictionFactor:'0.02',pipeLengthM:'10',pipeDiameterM:'0.1',fluidSpeedMS:'2'}))await page.locator('[name="'+name+'"]').fill(value);
  await page.locator('[name="pipeDiameterM"]').fill('0');
  assert.equal(await page.locator('#panel form').evaluate(form=>form.checkValidity()),false);
  await page.locator('[name="pipeDiameterM"]').fill('0.1');await page.locator('[name="fluidSpeedMS"]').fill('0');
  await page.locator('#panel button[type="submit"]').click();await page.waitForFunction(()=>document.querySelector('.result-row strong')?.textContent==='0');
  assert.match(await page.locator('#panel').innerText(),/Darcy.*Fanning/s);
  await page.locator('.back-directory').click();await page.locator('#search').fill('Reynolds');
  assert.equal(await page.locator('.tool-card[data-tool-key="hydraulics-reynolds"]').count(),1);
  await page.locator('.tool-card[data-tool-key="hydraulics-reynolds"]').focus();await page.keyboard.press('Enter');
  await page.locator('#panel[data-tool-key="hydraulics-reynolds"]').waitFor();
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 }finally{await browser?.close();await server.close()}
});
