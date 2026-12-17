import test from'node:test';import assert from'node:assert/strict';import{existsSync}from'node:fs';import{readFile}from'node:fs/promises';import{createServer}from'vite';import{chromium}from'playwright-core';import{pairedCopy}from'../src/paired-data-copy.js';
const executablePath=process.env.PRODUCT_TEST_CHROMIUM||chromium.executablePath();
test('editable paired data, seven actual metrics, source SSE/SST, isolated drafts and keyboard actions work in all locales',{skip:!existsSync(executablePath),timeout:90000},async()=>{
 const server=await createServer({logLevel:'silent',server:{host:'127.0.0.1',port:0}});let browser;
 try{
 await server.listen();browser=await chromium.launch({executablePath,headless:true});const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(server.resolvedUrls.local[0]+'#/ai-model-error-change');
 const editor=page.locator('.paired-editor'),metric=key=>editor.locator('[data-metric='+key+'] dd'),input=key=>editor.locator('[name='+key+']'),tab=key=>page.locator('[data-paired-mode='+key+']'),action=n=>editor.locator('.paired-actions button').nth(n);
 for(const width of[1440,320]){await page.setViewportSize({width,height:900});for(const locale of['en','de','yo','pcm']){
 const copy=pairedCopy(locale);await page.locator('#language').selectOption(locale);assert.equal(await page.locator('#panel form').count(),1);await tab('paired').click();assert.equal(await page.locator('#panel > form:not(.paired-editor)').isVisible(),false);
 await input('observed').fill('3, -0.5, 2, 7');await input('predicted').fill('2.5, 0, 2, 8');await input('unit').fill('V');await input('predicted').press('Control+Enter');
 assert.equal(await metric('mae').innerText(),new Intl.NumberFormat(locale,{maximumFractionDigits:6}).format(.5)+' V');assert.equal(await metric('mse').innerText(),new Intl.NumberFormat(locale,{maximumFractionDigits:6}).format(.375)+' V²');assert.equal(await editor.locator('[data-metric]').count(),7);assert.equal(await action(3).isDisabled(),false);
 await input('observed').fill('0,1');assert.equal(await editor.locator('dd').count(),0);assert.equal(await action(3).isDisabled(),true);await input('predicted').fill('1,1');await action(0).press('Enter');assert.equal(await metric('mape').innerText(),copy.undefined);assert.equal(await metric('correlation').innerText(),copy.undefined);
 await input('observed').fill('1,,2');await action(0).click();assert.equal(await editor.locator('dd').count(),0);assert.equal(await input('observed').getAttribute('aria-invalid'),'true');
 await input('observed').fill('1,2,3');await input('predicted').fill('3,2,1');await action(0).click();assert.equal(await metric('rSquared').innerText(),'-3');assert.equal(await metric('correlation').innerText(),'-1');
 await tab('sums').click();assert.equal(await input('observed').isVisible(),false);assert.equal(await input('unit').inputValue(),'');await input('sse').fill('2');await input('sst').fill('1');await input('sst').press('Enter');assert.equal(await metric('rSquared').innerText(),'-1');assert.equal(await editor.locator('[data-metric]').count(),1);
 await input('sst').fill('0');await action(0).click();assert.equal(await input('sst').getAttribute('aria-invalid'),'true');assert.equal(await editor.locator('dd').count(),0);
 await action(1).press('Enter');assert.equal(await input('sse').inputValue(),'');assert.equal(await input('sst').inputValue(),'');assert.equal(await editor.locator('dd').count(),0);
 await tab('paired').click();assert.equal(await input('observed').inputValue(),'1,2,3');assert.equal(await input('unit').inputValue(),'V');await action(2).press('Enter');assert.equal(await editor.locator('#paired-status').innerText(),copy.exampleData);
 const download=page.waitForEvent('download');await action(3).press('Enter');const file=await download;const data=JSON.parse(await readFile(await file.path(),'utf8'));assert.equal(data.source,'example');assert.deepEqual(data.observed,[3,-.5,2,7]);assert.equal(data.metrics.mae,.5);
 const layout=await page.evaluate(()=>({w:innerWidth,outer:document.documentElement.scrollWidth}));assert.ok(layout.outer<=layout.w+1,JSON.stringify(layout));assert.equal(await page.locator('.paired-tabs').count(),1);
 await tab('change').click();assert.equal(await editor.isVisible(),false);assert.equal(await page.locator('#panel > form:not(.paired-editor)').isVisible(),true);
 }}
 await tab('paired').click();await input('observed').fill('1,2');await input('predicted').fill('1,2');await tab('sums').click();await action(2).click();await tab('paired').click();await action(0).click();assert.equal(await editor.locator('#paired-status').innerText(),pairedCopy('pcm').userData);await page.locator('#language').selectOption('en');assert.equal(await input('observed').inputValue(),'1,2');assert.equal(await editor.locator('dd').count(),0);
 await tab('change').click();await page.locator('#panel > form:not(.paired-editor) button[type=reset]').click();await tab('paired').click();assert.equal(await input('observed').inputValue(),'');assert.equal(await action(3).isDisabled(),true);assert.deepEqual(errors,[]);
 }finally{await browser?.close();await server.close();}
});
