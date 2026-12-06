import assert from 'node:assert/strict';
import test from 'node:test';
import {reynoldsNumber, darcyWeisbachHeadLoss, hydraulicModels} from '../src/hydraulics.js';
const water = {densityKgM3: 1000, speedMS: 1, diameterM: 0.1, dynamicViscosityPaS: 0.001};
const pipe = {frictionFactorDarcy: 0.02, lengthM: 10, diameterM: 0.1, speedMS: 2};
test('SI Reynolds reference case is dimensionless and responds to independent physical scaling', () => {
  assert.equal(reynoldsNumber(water), 100000);
  assert.equal(reynoldsNumber({...water, speedMS: 2}), 200000);
  assert.equal(reynoldsNumber({...water, dynamicViscosityPaS: 0.002}), 50000);
  assert.equal(reynoldsNumber({...water, diameterM: 0.2}), 200000);
});
test('Darcy reference case and quadratic velocity/linear length scaling preserve head units', () => {
  const baseline = darcyWeisbachHeadLoss(pipe);
  assert.ok(Math.abs(baseline - 0.4078864851911713) < 1e-12);
  assert.equal(darcyWeisbachHeadLoss({...pipe, speedMS: 4}), baseline * 4);
  assert.equal(darcyWeisbachHeadLoss({...pipe, lengthM: 20}), baseline * 2);
  assert.equal(darcyWeisbachHeadLoss({...pipe, diameterM: 0.2}), baseline / 2);
});
test('zero speed, length and friction have defined limiting results', () => {
  assert.equal(reynoldsNumber({...water, speedMS: 0}), 0);
  for (const field of ['speedMS', 'lengthM', 'frictionFactorDarcy']) assert.equal(darcyWeisbachHeadLoss({...pipe, [field]: 0}), 0);
});
test('missing, text, non-finite, negative and zero denominator inputs never produce a plausible numeric answer', () => {
  for (const fn of [reynoldsNumber, darcyWeisbachHeadLoss]) {
    const base = fn === reynoldsNumber ? water : pipe;
    for (const key of Object.keys(base)) for (const value of [undefined, '', '1', NaN, Infinity, -1]) assert.throws(() => fn({...base, [key]: value}));
  }
  for (const field of ['densityKgM3', 'diameterM', 'dynamicViscosityPaS']) assert.throws(() => reynoldsNumber({...water, [field]: 0}));
  assert.throws(() => darcyWeisbachHeadLoss({...pipe, diameterM: 0}));
});
test('numeric overflow is rejected rather than displayed as Infinity', () => {
  assert.throws(() => reynoldsNumber({...water, densityKgM3: 1e300, speedMS: 1e300}), /numeric range/);
  assert.throws(() => darcyWeisbachHeadLoss({...pipe, speedMS: 1e300}), /numeric range/);
});
test('model contracts explain units, friction-factor convention and scope', () => {
  assert.equal(hydraulicModels[0].outputUnit, 'dimensionless');assert.equal(hydraulicModels[1].outputUnit, 'm');
  assert.match(hydraulicModels[1].assumptions, /Darcy.*Fanning/);
  assert.ok(Object.isFrozen(hydraulicModels) && hydraulicModels.every(Object.isFrozen));
});

// Native form adapter: inputs are explicit SI numeric strings, as entered in forms.
import {calculatePracticalTool,practicalTools} from '../src/practical-tools.js';
import {directoryTracks,validateDirectory} from '../src/calculator-directory.js';
const nativeRe={fluidDensityKgM3:'1000',fluidSpeedMS:'1',characteristicDiameterM:'0.1',dynamicViscosityPaS:'0.001'};
const nativeDarcy={darcyFrictionFactor:'0.02',pipeLengthM:'10',pipeDiameterM:'0.1',fluidSpeedMS:'2'};
test('native hydraulic forms give the SI reference outputs in all four locales and existing fluid group',()=>{
 for(const locale of ['en','de','yo','pcm']){
  const re=calculatePracticalTool('hydraulics-reynolds',nativeRe,locale);
  const darcy=calculatePracticalTool('hydraulics-darcy-head-loss',nativeDarcy,locale);
  assert.equal(re[0][1],100000);assert.ok(re[0][0].length);
  assert.ok(Math.abs(darcy[0][1]-0.4078864851911713)<1e-12);assert.ok(darcy[0][0].length);
 }
 const all=directoryTracks.flatMap(track=>track.groups.flatMap(group=>group.keys));
 assert.equal(all.length,204);
 for(const key of ['hydraulics-reynolds','hydraulics-darcy-head-loss']){
  assert.equal(all.filter(value=>value===key).length,1);
  assert.ok(directoryTracks.find(track=>track.id==='electronics').groups.find(group=>group.id==='fluid').keys.includes(key));
  for(const field of practicalTools[key].fields)assert.equal(field.label.split('|').length,4);
 }
});
test('native hydraulic forms reject missing fields, wrong signs, zero denominators and excessive results',()=>{
 for(const [key,input] of [['hydraulics-reynolds',nativeRe],['hydraulics-darcy-head-loss',nativeDarcy]]){
  for(const field of practicalTools[key].fields)for(const value of ['',undefined,'NaN','Infinity','-1'])assert.throws(()=>calculatePracticalTool(key,{...input,[field.key]:value}));
 }
 for(const field of ['fluidDensityKgM3','characteristicDiameterM','dynamicViscosityPaS'])assert.throws(()=>calculatePracticalTool('hydraulics-reynolds',{...nativeRe,[field]:'0'}));
 assert.throws(()=>calculatePracticalTool('hydraulics-darcy-head-loss',{...nativeDarcy,pipeDiameterM:'0'}));
 assert.equal(calculatePracticalTool('hydraulics-reynolds',{...nativeRe,fluidSpeedMS:'0'})[0][1],0);
 assert.equal(calculatePracticalTool('hydraulics-darcy-head-loss',{...nativeDarcy,pipeLengthM:'0'})[0][1],0);
 assert.throws(()=>calculatePracticalTool('hydraulics-reynolds',{...nativeRe,dynamicViscosityPaS:'5e-324'}));
});
