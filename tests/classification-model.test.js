import test from'node:test';import assert from'node:assert/strict';
import{classificationMetrics,classificationValues,f1FromRates,COUNT_FIELDS}from'../src/classification-model.js';
import{classificationRows,CLASSIFICATION_COPY}from'../src/classification-copy.js';
import{errorFields}from'../src/form-errors.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10);
test('real confusion-matrix counts produce five metrics and meaningful absent-class results',()=>{
 const a=classificationValues(8,2,9,1);
 [80,88.88888888888889,81.81818181818181,84.21052631578948,85].forEach((want,i)=>near(a[i],want));near(f1FromRates(a[0],a[1]).f1Percent,a[3]);
 assert.deepEqual(classificationValues(0,0,10,0),[null,null,100,null,100]);
 assert.deepEqual(classificationValues(10,0,0,0),[100,100,null,100,100]);
 assert.deepEqual(classificationValues(0,2,8,0),[0,null,80,0,80]);
 assert.deepEqual(classificationValues(0,0,8,2),[null,0,100,0,80]);
 assert.deepEqual(classificationValues(0,10,0,10),[0,0,0,0,0]);
 const data={truePositiveCount:0,falsePositiveCount:0,trueNegativeCount:10,falseNegativeCount:0},copy={...data},r=classificationMetrics(data);
 assert.equal(r.total,10);assert.equal(r.undefinedReasons.precisionPercent,'no-predicted-positives');
 assert.equal(r.undefinedReasons.f1Percent,'no-positive-observations-or-predictions');
 assert.deepEqual(data,copy);assert.deepEqual(r.units,{counts:'observations',scores:'percent'});
});
test('count validity and empty datasets fail without inventing scores',()=>{
 assert.throws(()=>classificationValues(0,0,0,0),/classification-empty/);
 for(const bad of[-1,.5,Infinity,NaN,'8',1e12+1])assert.throws(()=>classificationValues(bad,1,1,1),e=>e.field==='truePositiveCount');
 assert.deepEqual(errorFields('classification-metrics',Error('classification-empty'),{}),COUNT_FIELDS);
 assert.equal(classificationValues(1e12,1e12,1e12,1e12)[4],50);
});
test('direct F1 uses defined percent rates, validates actual fields and declares the zero convention',()=>{
 near(f1FromRates(80,90).f1Percent,84.70588235294117);
 assert.equal(f1FromRates(100,100).f1Percent,100);assert.equal(f1FromRates(0,90).f1Percent,0);
 assert.equal(f1FromRates(0,0).f1Percent,0);assert.equal(f1FromRates(0,0).zeroConvention,true);
 for(const bad of[-1,101,NaN,Infinity,'80'])assert.throws(()=>f1FromRates(bad,90),e=>e.field==='precisionPercent');
 near(f1FromRates(20,80).f1Percent,f1FromRates(80,20).f1Percent);assert.equal(f1FromRates(1e-300,1e-300).f1Percent,1e-300);assert.equal(f1FromRates(Number.MIN_VALUE,Number.MIN_VALUE).f1Percent,Number.MIN_VALUE);
});
test('undefined scores have translated mathematical explanations rather than dash placeholders',()=>{
 for(const locale of['en','de','yo','pcm']){
  const rows=classificationRows([['P',null],['R',null],['TNR',100],['F1',null],['ACC',100]],locale);
  assert.equal(rows[0][1],CLASSIFICATION_COPY[locale].undefined[0]);
  assert.equal(rows[1][1],CLASSIFICATION_COPY[locale].undefined[1]);
  assert.equal(rows[3][1],CLASSIFICATION_COPY[locale].undefined[3]);
  assert.equal(rows[4][1],'100');assert.ok(rows.every(r=>r[1]!=='—'));
 }
});
