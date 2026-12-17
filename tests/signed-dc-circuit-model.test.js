import test from 'node:test';
import assert from 'node:assert/strict';
import {solveSignedDCCircuit as solve,SIGNED_DC_PAIRS} from '../src/signed-dc-circuit-model.js';
import {solveDCCircuit} from '../src/dc-circuit-model.js';
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<=Math.max(1,Math.abs(expected))*1e-12,actual+' != '+expected);

test('all original signed Ohm and power branches retain actual V/I/R/P quantities',()=>{
 for(const[pair,inputs,key,expected]of[
  ['VI',{V:-24,I:-4},'R',6],['IR',{I:-4,R:6},'V',-24],['VR',{V:-24,R:6},'I',-4],
  ['VI',{V:-24,I:4},'P',-96],['VP',{P:-96,V:24},'I',-4],['IP',{P:-96,I:4},'V',-24],
  ['VI',{V:24,I:-4},'R',-6],['IR',{I:4,R:-6},'P',-96],
 ]){const r=solve(pair,inputs);close(r[key],expected);assert.equal(r.referenceConvention,'signed-algebraic');}
 assert.throws(()=>solveDCCircuit('VI',{V:-24,I:-4}),'Passive magnitude API must remain unchanged');
});
test('signed pair solutions preserve algebraic identities across reference orientations',()=>{
 for(const V of[-24,-0.25,0.25,24])for(const I of[-4,-0.5,0.5,4]){
  const R=V/I,P=V*I;
  for(const pair of SIGNED_DC_PAIRS){const input=Object.fromEntries([...pair].map(k=>[k,{V,I,R,P}[k]])),r=solve(pair,input);for(const key of['V','I','R','P'])close(r[key],{V,I,R,P}[key]);close(r.V*r.I,r.P);close(r.I*r.R,r.V);}
 }
});
test('zero results, open resistance and ambiguous orientation remain explicit',()=>{
 assert.equal(solve('VI',{V:0,I:-4}).R,0);
 assert.equal(solve('VI',{V:-24,I:0}).R,null);
 assert.equal(solve('VI',{V:-24,I:0}).resistanceReason,'open');
 assert.equal(solve('VI',{V:0,I:0}).resistanceReason,'undetermined');
 assert.equal(solve('IR',{I:-4,R:0}).P,0);
 assert.equal(solve('IP',{P:0,I:-4}).R,0);
 for(const[pair,input,field]of[['VR',{V:-24,R:0},'R'],['VP',{P:-96,V:0},'V'],['IP',{P:-96,I:0},'I']])assert.throws(()=>solve(pair,input),error=>error.message==='nonzero'&&error.field===field);
 assert.throws(()=>solve('RP',{R:6,P:96}),error=>error.message==='orientation');
});
test('unsupported numbers never produce plausible signed results',()=>{
 for(const value of[NaN,Infinity,-Infinity,'24',null,undefined,1n,Symbol('value'),{},1e13,-1e13,1e-13,-1e-13])assert.throws(()=>solve('VI',{V:value,I:4}),error=>error.message==='bounds'&&error.field==='V');
 assert.throws(()=>solve('VR',{V:1e12,R:1e-12}),error=>error.message==='range');
 assert.throws(()=>solve('VI',{V:1e12,I:1e12}),error=>error.message==='range');
});
