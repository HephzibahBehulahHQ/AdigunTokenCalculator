import test from 'node:test';
import assert from 'node:assert/strict';
import {hydrostaticPressure,circularPipeFlow} from '../src/hydraulics.js';
import {calculatePracticalTool,practicalTools} from '../src/practical-tools.js';
const close=(a,b)=>assert.ok(Math.abs(a-b)<=1e-12*Math.max(1,Math.abs(b)),`${a} != ${b}`);
test('static gauge pressure reference, zero and density/depth scaling',()=>{
 close(hydrostaticPressure({densityKgM3:1000,depthM:10}),98066.5);
 assert.equal(hydrostaticPressure({densityKgM3:1000,depthM:0}),0);
 close(hydrostaticPressure({densityKgM3:2000,depthM:20}),4*98066.5);
});
test('circular pipe uses internal diameter squared and mean volumetric velocity',()=>{
 const p=circularPipeFlow({flowM3S:0.01,diameterM:0.1});
 close(p.areaM2,Math.PI/400);close(p.speedMS,4/Math.PI);
 close(circularPipeFlow({flowM3S:0.02,diameterM:0.2}).speedMS,p.speedMS/2);
 assert.equal(circularPipeFlow({flowM3S:0,diameterM:0.1}).speedMS,0);
});
test('new models reject nonnumeric, missing, negative, degenerate and overflow inputs',()=>{
 for(const bad of [undefined,NaN,Infinity,'10',-1]){
  assert.throws(()=>hydrostaticPressure({densityKgM3:1000,depthM:bad}));
  assert.throws(()=>circularPipeFlow({flowM3S:bad,diameterM:0.1}));
 }
 for(const diameterM of [0,-1,Number.MIN_VALUE,Infinity])assert.throws(()=>circularPipeFlow({flowM3S:1,diameterM}));
 assert.throws(()=>hydrostaticPressure({densityKgM3:0,depthM:10}));
 assert.throws(()=>hydrostaticPressure({densityKgM3:1e308,depthM:10}));
});
test('two new native contracts validate fields and localize all four labels/results',()=>{
 for(const [key,input,expected] of [
  ['hydraulics-static-pressure',{staticDensityKgM3:1000,staticDepthM:10},[98066.5]],
  ['hydraulics-pipe-flow',{pipeFlowM3S:0.01,flowPipeDiameterM:0.1},[Math.PI/400,4/Math.PI]],
 ]){
  const def=practicalTools[key];assert.equal(def.title.split('|').length,4);assert.match(def.description,/Example:/);
  for(const locale of ['en','de','yo','pcm']){
   const r=calculatePracticalTool(key,input,locale);r.forEach((v,i)=>close(v[1],expected[i]));
   assert.throws(()=>calculatePracticalTool(key,{},locale));
  }
 }
});
