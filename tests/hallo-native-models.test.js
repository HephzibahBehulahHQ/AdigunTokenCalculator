import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {practicalTools,calculatePracticalTool} from '../src/practical-tools.js';
const manifest=JSON.parse(await readFile(new URL('../docs/migrations/hallo/verified-native-models.json',import.meta.url)));
export const reviewedModels=manifest.models;
const near=(actual,want)=>assert.ok(Math.abs(actual-want)<=Math.max(1e-10,Math.abs(want)*1e-12),`${actual} != ${want}`);
for(const entry of reviewedModels)test('reviewed hallo contract: '+entry.sourceName,()=>{
 const tool=practicalTools[entry.nativeToolId];assert.ok(tool);assert.equal(entry.values.length,tool.fields.length);
 const inputs=Object.fromEntries(tool.fields.map((field,i)=>[field.key,entry.values[i]]));
 for(const locale of ['en','de','yo','pcm']){
  const result=calculatePracticalTool(entry.nativeToolId,inputs,locale);near(result[entry.outputIndex][1],entry.expected);
  for(const field of tool.fields){assert.equal(field.label.split('|').length,4);assert.ok(field.label.split('|').every(label=>label.trim()&&!/^(value|wert) [ab]$/i.test(label)));
   for(const invalid of ['',Infinity,NaN])assert.throws(()=>calculatePracticalTool(entry.nativeToolId,{...inputs,[field.key]:invalid},locale));
  }
 }
});
test('additional readings do not change source quantities; physical invalid cases reject',()=>{
 const run=(id,values)=>calculatePracticalTool(id,Object.fromEntries(practicalTools[id].fields.map((f,i)=>[f.key,values[i]])),'en').map(r=>r[1]);
 assert.equal(run('fundamentals-energy-cost',[2,3,0])[0],6);assert.equal(run('fundamentals-energy-cost',[2,3,100])[0],6);
 assert.equal(run('engineering-plus-electric-charge',[2,30,0])[0],60);assert.equal(run('engineering-plus-electric-charge',[2,30,100])[0],60);
 for(const [id,values]of [['fundamentals-three-phase-power',[400,10,1.1]],['led-series-resistor',[2,2,1,20]],['led-series-resistor',[12,2,1,0]],['hydraulics-reynolds',[1000,2,.05,0]],['engineering-plus-current-runtime',[100,0]]])assert.throws(()=>run(id,values));
 assert.equal(run('engineering-plus-current-runtime',[0,5])[0],0);assert.equal(run('hydraulics-reynolds',[1000,0,.05,.001])[0],0);
});
