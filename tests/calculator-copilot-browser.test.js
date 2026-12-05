import {test} from 'node:test';import assert from 'node:assert/strict';import {existsSync} from 'node:fs';import {createServer} from 'vite';import {chromium} from 'playwright-core';
const executablePath=process.env.PRODUCT_TEST_CHROMIUM||chromium.executablePath();
test('native calculator copilot produces actual results without uploading calculator data',{skip:!existsSync(executablePath),timeout:90000},async()=>{
 const server=await createServer({logLevel:'silent',server:{host:'127.0.0.1',port:0}});let browser;
 try{await server.listen();browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox']});const page=await browser.newPage();let cloudRequests=0;page.on('request',r=>{if(r.url().includes('/api/bot'))cloudRequests++;});await page.goto(server.resolvedUrls.local[0]);await page.locator('.token-bot-launch').click();
  async function ask(text,expected){const previous=await page.locator('.token-bot-message.assistant').count();await page.locator('#token-bot-input').fill(text);await page.locator('[data-send]').click();await page.waitForFunction(n=>document.querySelectorAll('.token-bot-message.assistant').length>n,previous);assert.match(await page.locator('.token-bot-message.assistant').last().innerText(),expected);}
  await ask('calculate 12 / 3',/4/);await ask('convert 25 C to F',/77/);await ask('statistics 1, 2, 3',/2/);await ask('read this result',/2/);await ask('open token',/Opened/);await ask('count tokens hello world',/Tokens/);assert.equal(cloudRequests,0);
  await page.setViewportSize({width:390,height:844});await ask('calculate 2 + 3',/5/);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }finally{await browser?.close();await server.close();}
});
