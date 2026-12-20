import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:process.env.PRODUCT_TEST_CHROMIUM||chromium.executablePath()});
try{
 for(const lang of ['en','de','yo','pcm']){
  const page=await browser.newPage({viewport:{width:320,height:680}});
  page.setDefaultTimeout(7500);
  page.on('dialog',d=>d.accept());
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.origin!=='https://local.invalid')return route.abort();
    if(url.pathname==='/')return route.fulfill({contentType:'text/html',body:'<main></main>'});
    if(!/^\/src\/[A-Za-z0-9_./-]+\.js$/.test(url.pathname))return route.abort();
    return route.fulfill({contentType:'text/javascript',body:await readFile(new URL('..'+url.pathname,import.meta.url))});
  });
  await page.goto('https://local.invalid/');
  await page.evaluate(async lang=>{
    const {createLoadState,mountLoadCalculator}=await import('/src/tools/loadCalculatorUI.js');
    const {parseLoadV2Profile,serializeLoadV2Profile}=await import('/src/tools/loadProfileStorage.js');
    const state=window.state=createLoadState();
    state.devices=parseLoadV2Profile(serializeLoadV2Profile([{name:'Fan',watts:110,hoursPerDay:6,quantity:2}])).devices;
    window.rows=[]; window.__HB_TOKEN_WORKSPACE__={
      subscribe(cb){window.watch=cb;cb({allowed:true,cloudLoads:true});},
      dirty(){window.changed=true;},
      async loadProject(action,payload){
        if(action==='project-list')return {projects:rows};
        if(action==='project-save'){
          const project={id:payload.id,document:payload.document,name:payload.document.name,revision:1};
          rows.push(project);return {project};
        }
        if(action==='project-read')return {project:rows[0]};
        if(action==='project-delete'){rows.length=0;return {ok:true};}
        throw Error('unexpected action');
      }
    };
    mountLoadCalculator(document.querySelector('main'),{state,lang});
  },lang);
  const panel=page.locator('details').filter({has:page.locator('input[maxlength="240"]')});
  await panel.locator('summary').click();
  await panel.locator('input').fill('Fan A');
  const buttons=panel.locator('button');
  await buttons.nth(1).click();
  await page.waitForFunction(()=>window.rows.length===1);
  assert.deepEqual(await page.evaluate(()=>[rows[0].name,rows[0].document.data.devices[0].watts,localStorage.length]),['Fan A',110,0]);
  await page.evaluate(()=>state.devices=[]);
  await buttons.nth(2).click();
  await page.waitForFunction(()=>window.changed);
  assert.equal(await page.evaluate(()=>state.devices[0].watts),110);
  await buttons.nth(3).click();
  await page.waitForFunction(()=>window.rows.length===0);
  await page.evaluate(()=>watch({allowed:false,cloudLoads:false}));
  assert.equal(await panel.isVisible(),false);
  assert.equal(await panel.locator('input').inputValue(),'');
  console.log(lang,'native load save/open/delete + access loss passed using isolated cloud fixture');
  await page.close();
 }
}finally{await browser.close();}
