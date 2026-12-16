import test from'node:test';import assert from'node:assert/strict';import{existsSync}from'node:fs';import{readFile}from'node:fs/promises';import{createServer}from'vite';import{chromium}from'playwright-core';import{COUNT_FIELDS}from'../src/classification-model.js';import{CLASSIFICATION_COPY}from'../src/classification-copy.js';
const executablePath=process.env.PRODUCT_TEST_CHROMIUM||chromium.executablePath();
test('actual classification counts, explicit undefined scores, direct F1 rates and independent reports work in four locales',{skip:!existsSync(executablePath),timeout:90000},async()=>{
 const server=await createServer({logLevel:'silent',server:{host:'127.0.0.1',port:0}});let browser;
 try{
  await server.listen();browser=await chromium.launch({executablePath,headless:true});const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(server.resolvedUrls.local[0]+'#/classification-metrics');
  const fillCounts=async values=>{for(let i=0;i<4;i++)await page.locator('[name='+COUNT_FIELDS[i]+']').fill(String(values[i]));};
  const calculateCounts=async()=>{await page.locator('#panel button[type=submit]').click();await page.locator('.result:not(.result-error)').waitFor();};
  for(const width of[1440,320]){
   await page.setViewportSize({width,height:900});
   for(const locale of['en','de','yo','pcm']){
    const copy=CLASSIFICATION_COPY[locale];await page.locator('#language').selectOption(locale);
    await page.locator('.classification-tabs button').first().click();await fillCounts([80,20,90,10]);await calculateCounts();
    assert.deepEqual(await page.locator('.result-row strong').allInnerTexts(),[80,88.889,81.818,84.211,85].map(v=>new Intl.NumberFormat(locale,{maximumFractionDigits:3}).format(v)));
    for(const field of COUNT_FIELDS)assert.match(await page.locator('[name='+field+']').locator('..').innerText(),/TP|FP|TN|FN/);
    await fillCounts([0,0,10,0]);await calculateCounts();const rows=await page.locator('.result-row strong').allInnerTexts();
    assert.deepEqual(rows,[copy.undefined[0],copy.undefined[1],'100',copy.undefined[3],'100']);assert.ok(rows.every(v=>v!=='—'));
    await page.locator('.classification-tabs button').last().click();assert.equal(await page.locator('#panel button[type=submit]').isVisible(),false);
    await page.locator('[name=precisionPercent]').fill('80');await page.locator('[name=recallPercent]').fill('90');await page.locator('[name=recallPercent]').press('Enter');
    assert.equal(await page.locator('.classification-rate-result dd').innerText(),new Intl.NumberFormat(locale,{maximumFractionDigits:3}).format(84.706)+' %');
    await page.locator('[name=precisionPercent]').fill('0');await page.locator('[name=recallPercent]').fill('0');await page.locator('.classification-actions button').first().click();
    assert.equal(await page.locator('.classification-rate-result dd').innerText(),'0 %');assert.ok((await page.locator('.classification-rate-result').innerText()).includes(copy.zero));
    await page.locator('[name=precisionPercent]').fill('1e-300');await page.locator('[name=recallPercent]').fill('1e-300');await page.locator('.classification-actions button').first().click();assert.notEqual(await page.locator('.classification-rate-result dd').innerText(),'0 %');await page.locator('[name=precisionPercent]').fill('101');assert.equal(await page.locator('.classification-export').isDisabled(),true);
    await page.locator('.classification-actions button').first().click();assert.equal(await page.locator('[name=precisionPercent]').getAttribute('aria-invalid'),'true');
    await page.locator('.classification-tabs button').first().click();assert.equal(await page.locator('[name=trueNegativeCount]').inputValue(),'10');
    assert.equal(await page.locator('.result-row strong').last().innerText(),'100');assert.equal(await page.locator('.classification-export').isDisabled(),false);
    await page.locator('.classification-tabs button').last().click();assert.equal(await page.locator('[name=precisionPercent]').inputValue(),'101');
    await page.locator('.classification-actions button').nth(1).click();assert.equal(await page.locator('[name=precisionPercent]').inputValue(),'');
    await page.locator('.classification-tabs button').first().click();assert.equal(await page.locator('[name=trueNegativeCount]').inputValue(),'10');assert.equal(await page.locator('.result-row strong').last().innerText(),'100');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1));await page.locator('#theme').click();
   }
  }
  const downloadReport=async()=>{const promise=page.waitForEvent('download');await page.locator('.classification-export').click();const file=await promise;return JSON.parse(await readFile(await file.path(),'utf8'));};
  const counts=await downloadReport();assert.equal(counts.model,'binary-classification-counts');assert.equal(counts.metrics.accuracyPercent,100);assert.equal(counts.metrics.precisionPercent,null);assert.equal(counts.undefinedReasons.precisionPercent,'no-predicted-positives');assert.equal(counts.units.counts,'observations');assert.ok(!Object.hasOwn(counts,'values'));
  await fillCounts([0,0,0,0]);await page.locator('#panel button[type=submit]').click();await page.locator('.result-error').waitFor();
  assert.ok((await page.locator('.result-error').innerText()).includes(CLASSIFICATION_COPY.pcm.empty));for(const field of COUNT_FIELDS)assert.equal(await page.locator('[name='+field+']').getAttribute('aria-invalid'),'true');
  await page.locator('[name=trueNegativeCount]').fill('10');assert.equal(await page.locator('.result-error').count(),0);assert.equal(await page.locator('.classification-export').isDisabled(),true);await calculateCounts();
  await page.locator('.classification-tabs button').last().click();await page.locator('.classification-actions button').last().click();const rates=await downloadReport();assert.equal(rates.source,'example');assert.equal(rates.precisionPercent,80);assert.ok(Math.abs(rates.f1Percent-84.70588235294117)<1e-10);
  await page.locator('#language').selectOption('de');assert.equal(await page.locator('[name=precisionPercent]').inputValue(),'80');assert.equal(await page.locator('.classification-rate-result dd').innerText(),'84,706 %');
  await page.locator('.classification-tabs button').first().click();assert.equal(await page.locator('[name=trueNegativeCount]').inputValue(),'10');await fillCounts([10,0,0,0]);await calculateCounts();await page.locator('.classification-tabs button').last().click();assert.equal(await page.locator('[name=precisionPercent]').inputValue(),'80');assert.equal(await page.locator('.classification-rate-result dd').innerText(),'84,706 %');await page.locator('.classification-actions button').nth(1).click();await page.locator('.classification-tabs button').first().click();assert.equal(await page.locator('[name=truePositiveCount]').inputValue(),'10');assert.equal(await page.locator('.result-row strong').last().innerText(),'100');await page.locator('#panel button[type=reset]').click();
  assert.equal(await page.locator('[name=trueNegativeCount]').inputValue(),'');assert.equal(await page.locator('.classification-export').isDisabled(),true);await page.locator('.classification-tabs button').last().click();assert.equal(await page.locator('[name=precisionPercent]').inputValue(),'');
  assert.equal(await page.locator('.classification-tabs').count(),1);assert.deepEqual(errors,[]);
 }finally{await browser?.close();await server.close();}
});
