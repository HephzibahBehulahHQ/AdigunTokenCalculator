import test from 'node:test';import assert from 'node:assert/strict';import {existsSync} from 'node:fs';import {readFile} from 'node:fs/promises';import {createServer} from 'vite';import {chromium} from 'playwright-core';import {practicalTools} from '../src/practical-tools.js';
const entries=JSON.parse(await readFile(new URL('../docs/migrations/hallo/verified-native-models.json',import.meta.url))).models;
const executablePath=process.env.PRODUCT_TEST_CHROMIUM||chromium.executablePath();
test('seven retained engineering relationships have real editable native quantities in four locales',{skip:!existsSync(executablePath),timeout:90000},async()=>{
 const server=await createServer({logLevel:'silent',server:{host:'127.0.0.1',port:0}});let browser;
 try{await server.listen();browser=await chromium.launch({executablePath,headless:true});const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(server.resolvedUrls.local[0]);
 for(const width of[1440,320]){await page.setViewportSize({width,height:900});for(const locale of['en','de','yo','pcm']){await page.locator('#language').selectOption(locale);
  for(const entry of entries){await page.goto(server.resolvedUrls.local[0]+'#/'+entry.nativeToolId);const tool=practicalTools[entry.nativeToolId];
   for(let i=0;i<tool.fields.length;i++){const field=page.locator('[name='+tool.fields[i].key+']');await field.fill(String(entry.values[i]));assert.ok((await field.locator('..').innerText()).trim().length>0)}
   await page.locator('#panel button[type=submit]').click();await page.locator('.result:not(.result-error)').waitFor();
   const expected=new Intl.NumberFormat(locale,{maximumFractionDigits:3}).format(entry.expected);assert.equal(await page.locator('.result-row strong').nth(entry.outputIndex).innerText(),expected,entry.sourceName+' '+locale);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),entry.nativeToolId+' overflow');
   await page.locator('[name='+tool.fields[0].key+']').fill('');assert.equal(await page.locator('.result:not(.result-error)').count(),0);await page.locator('#panel button[type=submit]').click();assert.equal(await page.locator('.result:not(.result-error)').count(),0);assert.equal(await page.locator('[name='+tool.fields[0].key+']').evaluate(input=>input.checkValidity()),false);
  }
  await page.locator('#theme').click();
 }}assert.deepEqual(errors,[]);
 }finally{await browser?.close();await server.close()}
});
