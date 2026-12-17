import test from'node:test';import assert from'node:assert/strict';
import{parseSeries,pairedDataMetrics,rSquaredFromSums}from'../src/paired-data-model.js';
import{pairedCopy}from'../src/paired-data-copy.js';
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<=Math.max(1e-15,Math.abs(expected)*1e-12),`${actual} != ${expected}`);
test('all seven metrics use genuine paired observations and different dimensional meanings',()=>{
 const r=pairedDataMetrics('3, -0.5, 2, 7','2.5, 0, 2, 8');assert.equal(r.count,4);near(r.metrics.mae,.5);near(r.metrics.mse,.375);near(r.metrics.rmse,Math.sqrt(.375));near(r.metrics.mape,100*(1/6+1+1/7)/4);near(r.sse,1.5);near(r.sst,29.1875);near(r.metrics.rSquared,1-1.5/29.1875);
 const a=pairedDataMetrics('1,2,3','3,2,1');near(a.metrics.correlation,-1);near(a.metrics.rSquared,-3);assert.notEqual(a.metrics.rSquared,a.metrics.correlation**2);
});
test('zero denominators, constant inputs and singleton data stay explicitly undefined',()=>{
 const r=pairedDataMetrics('0,1','1,1');assert.equal(r.metrics.mape,null);assert.equal(r.metrics.correlation,null);near(r.metrics.rSquared,-1);
 const constant=pairedDataMetrics('2,2','2,2');assert.equal(constant.metrics.rSquared,null);assert.equal(constant.metrics.correlation,null);assert.equal(constant.metrics.mae,0);assert.equal(constant.metrics.mape,0);
 const one=pairedDataMetrics('2','3');assert.equal(one.metrics.rSquared,null);assert.equal(one.metrics.correlation,null);assert.equal(one.metrics.mae,1);
});
test('parsers reject missing entries, coercion, mismatches and undeclared scales',()=>{
 for(const value of['','1,,2','1; ;2','1,','NaN','Infinity','0x10','1e999','1e-9999','1e-13','1e13','[1,2]','true'])assert.throws(()=>parseSeries(value));
 assert.throws(()=>pairedDataMetrics('1 2','1'));assert.throws(()=>parseSeries(Array(2001).fill('1').join(',')));assert.throws(()=>parseSeries(' '.repeat(64001)));assert.deepEqual(parseSeries('1 2;3\n-4.5e1'),[1,2,3,-45]);assert.deepEqual(parseSeries('-0,0e-999'),[-0,0]);
});
test('SSE/SST mode preserves the source contract, negative R² and strict positive SST',()=>{
 near(rSquaredFromSums(1.5,29.1875),1-1.5/29.1875);assert.equal(rSquaredFromSums(0,1),1);assert.equal(rSquaredFromSums(2,1),-1);
 for(const args of[[-1,1],[1,0],[1,-1],[Infinity,1],['1',1],[1,NaN],[1e31,1],[1,1e-25],[1e-25,1]])assert.throws(()=>rSquaredFromSums(...args));
});
test('affine correlation, dimensional scaling and small nonzero errors remain meaningful',()=>{
 const r=pairedDataMetrics('1,2,3','3,5,7');near(r.metrics.correlation,1);
 const scaled=pairedDataMetrics('10,20,30','30,50,70');near(scaled.metrics.mae,10*r.metrics.mae);near(scaled.metrics.mse,100*r.metrics.mse);near(scaled.metrics.rmse,10*r.metrics.rmse);near(scaled.metrics.mape,r.metrics.mape);
 const tiny=pairedDataMetrics('1e-12,2e-12','2e-12,3e-12');near(tiny.metrics.mae,1e-12);assert.ok(tiny.metrics.mse>0);near(tiny.metrics.correlation,1);
 const large=pairedDataMetrics('-1e12,1e12','1e12,-1e12');for(const n of Object.values(large.metrics))assert.ok(Number.isFinite(n));
});
test('every interface locale includes scope, undefined reasons and named quantities',()=>{for(const locale of['en','de','yo','pcm']){const c=pairedCopy(locale);assert.ok(Object.values(c).every(x=>typeof x==='string'&&x.length));assert.match(c.observed,/y/);assert.match(c.predicted,/ŷ/);assert.match(c.scope,/MAPE/);assert.match(c.invalid,/2[,.]000/);}});
test('six source contracts remain discoverable within one existing workbench',async()=>{
 const{readFile}=await import('node:fs/promises');const{practicalTools}=await import('../src/practical-tools.js');const{calculatorSearchIndex,calculatorSearchScore,normalizeDirectorySearch}=await import('../src/calculator-directory.js');
 const manifest=JSON.parse(await readFile(new URL('../docs/migrations/hallo/PAIRED_DATA_MANIFEST.json',import.meta.url)));assert.equal(manifest.records.length,6);assert.equal(new Set(manifest.records.map(r=>r.sourceName)).size,6);
 const key='ai-model-error-change',t=practicalTools[key],index=calculatorSearchIndex({key,title:t.title,description:t.description,alternates:[],fields:t.fields.map(f=>f.label)});
 for(const row of manifest.records){assert.equal(row.nativeToolId,key);assert.ok(calculatorSearchScore(index,normalizeDirectorySearch(row.sourceName))>=0,row.sourceName);}
});
