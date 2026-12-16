import test from 'node:test';import assert from 'node:assert/strict';import {existsSync} from 'node:fs';import {createServer} from 'vite';import {chromium} from 'playwright-core';import {practicalExamples} from './fixtures/practical-examples.js';import {formatNumber} from '../src/format.js';
const executablePath=process.env.PRODUCT_TEST_CHROMIUM||chromium.executablePath();
test('migrated HVAC/mechanics use native fields, four languages and fixed unclipped layout',{skip:!existsSync(executablePath),timeout:180000},async()=>{
 const server=await createServer({logLevel:'silent',server:{host:'127.0.0.1',port:0}});let browser;
 try{await server.listen();const url=server.resolvedUrls.local[0],origin=new URL(url).origin;browser=await chromium.launch({executablePath,headless:true});const page=await browser.newPage();const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(new URL(r.url()).origin!==origin)external.push(r.url())});
 await page.goto(url+'#/engineering-air-changes');
 for(const width of [1440,390]){await page.setViewportSize({width,height:900});for(const locale of ['en','de','yo','pcm']){
 await page.locator('#language').selectOption(locale);
 for(const [key,input,expected]of practicalExamples.filter(x=>x[0].startsWith('engineering-')||x[0].startsWith('fundamentals-'))){
 await page.evaluate(k=>{location.hash='#/'+k},key);await page.locator('#panel[data-tool-key="'+key+'"]').waitFor();
 for(const [name,value]of Object.entries(input))await page.locator('[name="'+name+'"]').fill(String(value));
 await page.locator('#panel button[type="submit"]').click();await page.locator('.result:not(.result-error)').waitFor();assert.deepEqual(await page.locator('.result-row strong').allInnerTexts(),expected.map(v=>formatNumber(v,locale,3,true)));
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 assert.ok(await page.locator('#panel form').evaluate(f=>Array.from(f.elements).filter(e=>e.name).every(e=>e.labels?.[0]?.textContent.trim())));
 }
 }}assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 }finally{await browser?.close();await server.close()}
});
