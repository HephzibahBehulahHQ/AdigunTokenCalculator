// Exercise the exact production-built SPA against the real product account Worker.
// Only the isolated loopback provider/OTP delivery is synthetic; cookies and leases are native.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright-core';
import {nativeAccountServer} from '../tests/fixtures/native-account-server.mjs';
const engines=(process.env.STUDIO_ACCOUNT_ENGINES||'chromium').split(','),rows=[];
for(const engine of engines)for(const width of [320,1440]){
 console.log('BEGIN',engine,width);
 const fixture=await nativeAccountServer(new URL('../dist',import.meta.url).pathname);
 const executablePath=engine==='webkit'?process.env.PRODUCT_TEST_WEBKIT:process.env.PRODUCT_TEST_CHROMIUM||chromium.executablePath();
 const browser=await(engine==='webkit'?webkit:chromium).launch({executablePath,headless:true,args:engine==='chromium'?['--no-sandbox']:[]});
 try{
  const context=await browser.newContext({viewport:{width,height:width===320?568:900}}),page=await context.newPage();await page.clock.install();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  console.log('STEP',engine,width,'landing');
  await page.goto(fixture.url);const dialog=page.locator('dialog.product-account'),main=page.locator('#main');
  assert.equal(await dialog.isVisible(),false,'Landing stays free');
  assert.equal((await context.cookies()).some(c=>c.name.includes('trial')),false,'Landing must not consume trial');
  await page.locator('[data-cinema-action=explore]').click();await page.locator('#landing-depth').focus();await page.keyboard.press('End');assert.match(await page.locator('#landing-pressure').innerText(),/196,133/);
  await page.locator('#landing-film-open').click();assert.equal(await dialog.isVisible(),false,'Native film view stays free');assert.equal((await context.cookies()).some(c=>c.name.includes('trial')),false,'Native preview and films must not consume trial');await page.locator('#landing-film-back').click();
  await page.locator('#token-explore .cinema-close').click();await page.locator('header .open-studio').click();await page.waitForFunction(()=>document.body.classList.contains('calculator-studio')&&!document.querySelector('#main').inert);
  await page.locator('#studio-commandbar a[href="#/"]').click();await page.locator('.tool-card[data-tool-key="math"]').click();
  await page.waitForFunction(()=>document.body.classList.contains('calculator-studio')&&document.querySelector('.corporate-footer>.token-bot')&&!document.querySelector('#main').inert&&document.querySelector('.product-trial-status')?.textContent.includes('Guest'));
  await page.locator('#panel input[name="a"]').fill('21');await page.locator('#panel input[name="b"]').fill('2');await page.locator('#panel select[name="op"]').selectOption('multiply');await page.locator('#panel button[type="submit"]').click();await page.locator('.result').waitFor();assert.match(await page.locator('.result').innerText(),/42/);
  const copilot=await page.locator('.token-bot').elementHandle();
  assert.equal(await page.locator('.corporate-footer>.token-bot').count(),1);
  await page.locator('.token-bot-launch').click();await page.locator('#token-bot-input').fill('Draft kept locally');await page.locator('.token-bot [data-close]').click();
  const first=(await context.cookies()).find(c=>c.name==='qa-adiguntokencalculator-trial');assert.ok(first?.httpOnly);
  await page.locator('#studio-commandbar a[href="#landing"]').click();await page.locator('#landing-title').waitFor();await page.locator('header .open-studio').click();await page.waitForFunction(()=>document.body.classList.contains('calculator-studio')&&document.querySelector('.corporate-footer>.token-bot')&&!document.querySelector('#main').inert);assert.match(await page.locator('.result').innerText(),/42/);
  assert.ok(await page.evaluate(node=>node===document.querySelector('.corporate-footer>.token-bot'),copilot),'The same copilot node is preserved through landing/studio relocation');
  assert.equal(await page.locator('#token-bot-input').inputValue(),'Draft kept locally');
  assert.ok((await context.cookies()).find(c=>c.name===first.name).value===first.value,'Reentry cannot replace the signed lease');
  console.log('STEP',engine,width,'expiry');
  await fixture.advance(240000);await page.clock.fastForward(240000);await page.clock.resume();console.log('STEP',engine,width,'deadline advanced');await dialog.waitFor();assert.equal(await main.evaluate(e=>e.inert),true);assert.equal(await page.locator('.token-bot').evaluate(e=>e.inert),true);
  await page.evaluate(()=>{document.querySelector('#token-bot-input').value='calculate 7 * 9';document.querySelector('.token-bot [data-send]').dispatchEvent(new MouseEvent('click',{bubbles:true}));});
  await page.waitForFunction(()=>document.querySelector('.token-bot-log').textContent.includes('Sign in to continue'));
  assert.match(await page.locator('.result').textContent(),/42/,'Expired footer copilot cannot execute a workspace task');
  await dialog.getByRole('button',{name:'Back to landing'}).click();await page.locator('#landing-title').waitFor();await page.locator('header .open-studio').click();await dialog.waitFor();assert.equal(await main.evaluate(e=>e.inert),true,'Expired reentry stays locked');assert.match(await page.locator('.result').textContent(),/42/,'Expired draft stays mounted');
  await dialog.getByRole('button',{name:'Back to landing'}).click();await page.locator('#landing-title').waitFor();
  console.log('STEP',engine,width,'second tab');
  const second=await context.newPage();await second.bringToFront();await second.clock.resume();await second.goto(fixture.url+'/#/math');console.log('STEP',engine,width,'second tab loaded');await second.locator('dialog.product-account').waitFor();assert.equal(await second.locator('#main').evaluate(e=>e.inert),true,'Another tab cannot restart trial');console.log('STEP',engine,width,'second tab locked');await page.bringToFront();await page.locator('header .open-studio').click();await dialog.waitFor();
  console.log('STEP',engine,width,'register');
  const email=`${engine}${width}@example.test`,password='Synthetic fixture password 123';
  await dialog.locator('select[name="mode"]').selectOption('register');await dialog.getByLabel('Email',{exact:true}).fill(email);await dialog.getByLabel('Password',{exact:true}).fill(password);await dialog.getByRole('button',{name:'Send email code'}).click();await dialog.getByLabel('Email code',{exact:true}).fill('000000');await dialog.getByRole('button',{name:'Verify email code'}).click();await dialog.getByText('That code is incorrect or expired.').waitFor();assert.equal(await main.evaluate(e=>e.inert),true);
  await dialog.getByLabel('Email code',{exact:true}).fill('123456');await dialog.getByRole('button',{name:'Verify email code'}).click();await dialog.getByText('Account verified. Sign in with your password and a new email code.').waitFor();assert.equal(await main.evaluate(e=>e.inert),true,'Registration does not bypass verified sign-in');
  await dialog.getByLabel('Password',{exact:true}).fill(password);await dialog.getByRole('button',{name:'Send email code'}).click();
  await fixture.holdNextSession();await dialog.getByLabel('Email code',{exact:true}).fill('123456');await dialog.getByRole('button',{name:'Verify email code'}).click();await fixture.waitForHeld();
  await fixture.advance(28800000);await page.clock.fastForward(28800000);await page.clock.resume();await fixture.releaseSession();
  await dialog.getByText('Your session expired before verification completed.',{exact:false}).waitFor();assert.equal(await main.evaluate(e=>e.inert),true,'A response delayed beyond its entire real server session must never unlock');assert.match(await page.locator('.result').textContent(),/42/);
  await dialog.getByLabel('Password',{exact:true}).fill(password);await dialog.getByRole('button',{name:'Send email code'}).click();await dialog.getByLabel('Email code',{exact:true}).fill('123456');await dialog.getByRole('button',{name:'Verify email code'}).click();await dialog.waitFor({state:'hidden'});assert.equal(await main.evaluate(e=>e.inert),false);assert.match(await page.locator('.result').innerText(),/42/,'Native verified session unlocks the original calculation');
  assert.ok((await context.cookies()).find(c=>c.name==='qa-adiguntokencalculator-session')?.httpOnly,'Session is genuinely Worker-minted');
  assert.equal(await page.locator('#panel input[name="a"]').inputValue(),'21');await page.locator('#panel input[name="b"]').fill('3');await page.locator('#panel button[type="submit"]').click();assert.match(await page.locator('.result').innerText(),/63/);
  console.log('PASS',engine,width);
  assert.deepEqual(errors,[]);rows.push({engine,width,landingFree:true,serverMintedTrial:true,exactServerTrialMs:240000,expiryLocks:true,otherTabNoRestart:true,registrationThenVerifiedSignIn:true,realWorkerSession:true,delayedEntireSessionCannotUnlock:true,sameDraftRetained:true,sameCopilotNodeAndChatDraftRetained:true,expiredDockedCopilotCannotExecute:true,calculationAfterUnlock:63,errors});await context.close();
 }catch(error){console.error('Lifecycle case failed',engine,width);throw error;}finally{await browser.close();await fixture.close();}
}
console.log(JSON.stringify({productionBuild:'dist',cases:rows},null,2));
