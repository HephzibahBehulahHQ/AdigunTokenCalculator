import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateElectricalInverse as run,ELECTRICAL_INVERSE_MODELS as models,ELECTRICAL_INVERSE_ROUTES as routes} from '../src/electrical-inverse-models.js';
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<=Math.max(1,Math.abs(expected))*1e-12);
test('existing energy modes retain negative net transfer with actual J/kWh/Wh/W/time units',()=>{
 const work=run('electrical-work',{activePower:-100,durationSeconds:7200});
 assert.equal(work.results.energyJoules,-720000);assert.equal(work.results.energyKWh,-0.2);assert.equal(work.results.energyJoules/3600,-200);
 assert.deepEqual(work.inputUnits,{activePower:'W',durationSeconds:'s'});assert.deepEqual(work.resultUnits,{energyJoules:'J',energyKWh:'kWh'});
 const duration=run('electrical-duration',{energyWattHours:-200,activePower:-100});
 assert.deepEqual(duration.results,{durationHours:2,durationSeconds:7200});
 assert.equal(duration.inputUnits.energyWattHours,'Wh');assert.equal(duration.resultUnits.durationHours,'h');
 assert.equal(run('electrical-power',{energyJoules:-720000,durationSeconds:7200}).results.powerWatts,-100);
 assert.equal(Object.keys(models).length,64);assert.equal(routes['fundamentals-energy-cost'].length,5);assert.equal(new Set(routes['fundamentals-energy-cost']).size,5,'No duplicate energy operations added');
});
test('signed forward and inverse energy relationships round trip positive durations and real zero results',()=>{
 for(const power of[-100,-1,0,1,100])for(const hours of[0,0.5,2]){
  const work=run('electrical-work',{activePower:power,durationSeconds:hours*3600});
  close(work.results.energyJoules,power*hours*3600);close(work.results.energyKWh,power*hours/1000);
  if(power!==0){const duration=run('electrical-duration',{energyWattHours:power*hours,activePower:power});close(duration.results.durationHours,hours);}
  if(hours>0)close(run('electrical-power',{energyJoules:work.results.energyJoules,durationSeconds:hours*3600}).results.powerWatts,power);
 }
 assert.equal(Object.is(run('electrical-duration',{energyWattHours:0,activePower:-100}).results.durationHours,-0),false);
});
test('ambiguous zero divisors, negative time and incompatible energy/power signs never become plausible durations',()=>{
 for(const energy of[-200,0,200])assert.throws(()=>run('electrical-duration',{energyWattHours:energy,activePower:0}),error=>error.field==='activePower');
 for(const[energy,power]of[[-200,100],[200,-100]])assert.throws(()=>run('electrical-duration',{energyWattHours:energy,activePower:power}),error=>error.field==='energyWattHours');
 assert.throws(()=>run('electrical-work',{activePower:-100,durationSeconds:-1}));
 assert.throws(()=>run('electrical-power',{energyJoules:-200,durationSeconds:0}));
 for(const bad of[NaN,Infinity,-Infinity,'-100',1n])assert.throws(()=>run('electrical-work',{activePower:bad,durationSeconds:1}));
});
test('other magnitude and charge models retain their declared nonnegative domains',()=>{
 assert.throws(()=>run('three-phase-line-current',{activePower:-100,lineVoltage:400,powerFactor:0.8}));
 assert.throws(()=>run('reactive-power',{apparentPower:100,activePower:-50}));
 assert.equal(run('battery-charge-time',{capacityAh:100,currentAmps:5}).results.durationHours,20);
 assert.throws(()=>run('battery-charge-time',{capacityAh:100,currentAmps:-5}),error=>error.field==='currentAmps');
 for(const id of['electrical-work','electrical-power','electrical-duration']){
  assert.equal(models[id].scope.split('|').length,4);
  for(const field of models[id].fields)assert.equal(field.label.split('|').length,4);
 }
});
