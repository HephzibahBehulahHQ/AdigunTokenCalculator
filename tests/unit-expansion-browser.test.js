import test from 'node:test';import assert from 'node:assert/strict';import{existsSync}from'node:fs';import{createServer}from'vite';import{chromium}from'playwright-core';import{readFile}from'node:fs/promises';import{formatNumber}from'../src/format.js';
const manifest=JSON.parse(await readFile(new URL('../docs/migrations/hallo/PENDING_UNIT_BATCH.json',import.meta.url)));const families=[...new Map(manifest.records.map(r=>[r.group,r])).values()].map(r=>[r.group,r.example.fromUnit,r.example.toUnit,String(r.example.value),r.example.expected]);
const executablePath=process.env.PRODUCT_TEST_CHROMIUM||chromium.executablePath();
test('expanded converter keeps one form and one result with real quantities across locales and fixed viewports',{skip:!existsSync(executablePath),timeout:90000},async()=>{
 const server=await createServer({logLevel:'silent',server:{host:'127.0.0.1',port:0}});let browser;
 try{await server.listen();browser=await chromium.launch({executablePath,headless:true});const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(server.resolvedUrls.local[0]+'#/units');
 for(const width of[1440,320]){await page.setViewportSize({width,height:900});for(const locale of['en','de','yo','pcm']){await page.locator('#language').selectOption(locale);
 for(const[group,from,to,value,want]of families){
 await page.locator('[name=group]').selectOption(group);assert.equal(await page.locator('[name=group]').count(),1);assert.equal(await page.locator('.unit-equation').count(),1);assert.equal(await page.locator('.result').count(),0);
 await page.locator('[name=from]').selectOption(from);await page.locator('[name=to]').selectOption(to);await page.locator('[name=value]').fill(value);await page.locator('#panel button[type=submit]').click();await page.locator('.result:not(.result-error)').waitFor();assert.equal(await page.locator('.result').count(),1);assert.equal(await page.locator('.result-row strong').first().innerText(),formatNumber(want,locale,8,true)+' '+to);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1));
 }} }assert.deepEqual(errors,[]);
 }finally{await browser?.close();await server.close();}
});
