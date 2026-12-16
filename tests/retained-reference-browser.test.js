import test from 'node:test';import assert from 'node:assert/strict';import {existsSync} from 'node:fs';import {createServer} from 'vite';import {chromium} from 'playwright-core';
const executablePath=process.env.PRODUCT_TEST_CHROMIUM||chromium.executablePath();
test('subject reference search/details/native links work in four locales and fit mobile',{skip:!existsSync(executablePath),timeout:90000},async()=>{
 const server=await createServer({logLevel:'silent',server:{host:'127.0.0.1',port:0}});let browser;
 try{await server.listen();const url=server.resolvedUrls.local[0],origin=new URL(url).origin;browser=await chromium.launch({executablePath,headless:true});const page=await browser.newPage(),errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(new URL(r.url()).origin!==origin)external.push(r.url())});await page.goto(url+'#/fundamentals-ohm-current');
 for(const width of [1440,390]){await page.setViewportSize({width,height:900});for(const locale of ['en','de','yo','pcm']){
 await page.locator('#language').selectOption(locale);await page.locator('.corporate-footer-help').click();await page.locator('.reference-guide-toggle').click();await page.locator('.reference-guide-panel input').fill("Ohm's Law");await page.locator('.reference-guide-grid button').first().click();await page.locator('.reference-guide-detail button').waitFor();
 assert.ok(await page.locator('.corporate-help-dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1));await page.locator('.reference-guide-detail button').click();await page.waitForFunction(()=>!document.querySelector('.corporate-help-dialog').open);assert.equal(await page.locator('#panel').getAttribute('data-tool-key'),'fundamentals-ohm-current');
 // The disclosure remains open inside its closed parent dialog; close it explicitly before the next iteration.
 await page.locator('.corporate-footer-help').click();await page.locator('.reference-guide-toggle').click();await page.locator('.corporate-help-dialog [data-close]').click();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }}for(const [oldKey,key]of [['fundamentals-resistive-loss','fundamentals-ohm-voltage'],['engineering-plus-dc-power','fundamentals-ohm-resistance']]){await page.goto(url+'#/'+oldKey);await page.locator('#panel[data-tool-key="'+key+'"]').waitFor();}assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 }finally{await browser?.close();await server.close()}
});
