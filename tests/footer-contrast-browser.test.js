import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {createServer} from 'vite';
import {chromium} from 'playwright-core';
const executablePath=process.env.PRODUCT_TEST_CHROMIUM||chromium.executablePath();
test('native footer and calculator labels meet normal-text contrast in both themes and narrow viewports',{skip:!existsSync(executablePath),timeout:30000},async()=>{
 const server=await createServer({logLevel:'silent',server:{host:'127.0.0.1',port:0}});let browser;
 try {
  await server.listen();browser=await chromium.launch({executablePath,headless:true});const page=await browser.newPage();
  await page.goto(server.resolvedUrls.local[0]+"#studio");await page.locator('.tool-card').first().waitFor();
  // Dev intentionally disables offline registration; mount the real status component explicitly.
  await page.evaluate(async()=>{const {mountOfflineStatus}=await import('/src/offline.js');mountOfflineStatus(document.querySelector('footer'),{enabled:true})});
  for(const width of [320,1440])for(const theme of ['light','dark']){
   await page.setViewportSize({width,height:900});await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
   const ratio=await page.locator('.offline-status .notice').evaluate(node=>{
    const rgb=value=>value.match(/[\d.]+/g).slice(0,3).map(Number);
    const lum=values=>values.map(v=>{v/=255;return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
    const a=lum(rgb(getComputedStyle(node).color)),b=lum(rgb(getComputedStyle(node.closest('footer')).backgroundColor));return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
   });
   assert.ok(ratio>=4.5,theme+' footer contrast '+ratio);
   const labels=await page.locator('.field-label,.workspace aside>label').evaluateAll(nodes=>{
    const rgb=value=>value.match(/[\d.]+/g).slice(0,3).map(Number),lum=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
    return nodes.filter(n=>n.getBoundingClientRect().width).map(node=>{let parent=node,bg;do{bg=getComputedStyle(parent).backgroundColor;parent=parent.parentElement;}while(parent&&(bg==='rgba(0, 0, 0, 0)'||bg==='transparent'));const a=lum(rgb(getComputedStyle(node).color)),b=lum(rgb(bg));return{label:node.textContent,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)}});
   });
   assert.ok(labels.length>0,'Native form/directory labels are present');for(const label of labels)assert.ok(label.ratio>=4.5,theme+' '+label.label+' contrast '+label.ratio);

   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
 } finally {await browser?.close();await server.close()}
});
