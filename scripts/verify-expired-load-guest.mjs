// Real native UI + real cookie Worker. Only provider OTP/Auth responses are isolated fixtures.
import {chromium} from 'playwright-core';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {nativeAccountServer} from '../tests/fixtures/native-account-server.mjs';
const password='Fixture testing password 123',A='11111111-1111-4111-8111-111111111111',B='22222222-2222-4222-8222-222222222222',rows=[];
const browser=await chromium.launch({executablePath:process.env.PRODUCT_TEST_CHROMIUM||chromium.executablePath(),headless:true,args:['--no-sandbox']});
function harness(page){const frame=()=>page.frameLocator('#tc-workspaces>iframe:not([hidden])'),dialog=page.locator('#tc-account-dialog');return{page,frame,dialog,async ready(){await frame().locator('[data-owned-account]').waitFor();await frame().locator('#main:not([inert])').waitFor();},async open(){await frame().locator('[data-owned-account]').click();await dialog.waitFor();},async credentials(email,register=false){if(!await dialog.isVisible())await this.open();if(register)await dialog.locator('.tc-account-tabs button').nth(1).click();await dialog.locator('input[name=email]').fill(email);await dialog.locator('input[name=password]').fill(password);await dialog.locator('button[type=submit]').click();await dialog.locator('input[name=code]').fill('123456');await dialog.locator('button[type=submit]').click();},async member(){await page.waitForFunction(()=>document.querySelector('#tc-account-dialog form').hidden);await dialog.getByRole('button',{name:'Close',exact:true}).click();await this.ready();},async signout(){await this.open();await dialog.getByRole('button',{name:'Sign out',exact:true}).click();await dialog.locator('input[name=email]').waitFor();},async math(value){await this.ready();await frame().locator('#studio-commandbar a[href="#/"]').click();await frame().locator('.tool-card[data-tool-key="math"]').click();await frame().locator('#panel input[name=a]').fill(value);await frame().locator('#panel input[name=b]').fill('2');await frame().locator('#panel select[name=op]').selectOption('multiply');await frame().locator('#panel button[type=submit]').click();await frame().locator('.result').waitFor();}};}
const fixture=await nativeAccountServer(new URL('../dist',import.meta.url).pathname);
try{
  const setup=await browser.newPage();
  await setup.goto(fixture.url+'/#studio');
  const first=harness(setup);await first.ready();await first.credentials('a@example.test',true);
  await first.dialog.getByText(/Account verified. Sign in/).waitFor();await setup.close();
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  page.setDefaultTimeout(15000);
  page.on('dialog',d=>d.accept());
  const h=harness(page);
  await page.goto(fixture.url+'/#studio');
  await h.math('67891');
  await page.evaluate(()=>{
    const real=performance.now.bind(performance);
    Object.defineProperty(performance,'now',{value:()=>real()+245000});
  });
  await h.dialog.waitFor();
  const next=page.waitForEvent('download');
  await h.dialog.getByRole('button',{name:'Download guest analysis snapshot',exact:true}).click();
  const file=await next;
  const snapshot=JSON.parse(await readFile(await file.path(),'utf8'));
  assert(snapshot.fields.some(f=>f.name==='a'&&f.value==='67891'));
  await h.credentials('a@example.test');
  await h.member();
  await h.frame().locator('#panel input[name=a]').waitFor();
  assert.equal(await h.frame().locator('#panel input[name=a]').inputValue(),'67891');
  await h.signout();
  assert.equal(await h.dialog.getByRole('button',{name:'Download guest analysis snapshot'}).count(),0);
  console.log('PASS expired guest download, explicit current-attempt adoption, sign-out isolation');
}finally{await browser.close();await fixture.close();}
