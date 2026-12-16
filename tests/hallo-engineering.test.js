import test from 'node:test';import assert from 'node:assert/strict';import {calculatePracticalTool} from '../src/practical-tools.js';
const result=(key,data)=>calculatePracticalTool('engineering-'+key,data).map(x=>x[1]);
test('HVAC reference scaling and physical boundaries use actual inputs',()=>{
 assert.deepEqual(result('air-changes',{air_changes_Q:1,air_changes_V:300}),[12]);
 assert.deepEqual(result('fan-input-power',{fan_input_power_Q:0.5,fan_input_power_deltaP:400,fan_input_power_eta:1}),[200]);
 for(const eta of [0,-1,1.1,Infinity,''])assert.throws(()=>result('fan-input-power',{fan_input_power_Q:1,fan_input_power_deltaP:400,fan_input_power_eta:eta}));
 assert.throws(()=>result('humidity-ratio',{humidity_ratio_Pv:101,humidity_ratio_P:100}));
 assert.throws(()=>result('relative-humidity',{relative_humidity_Pv:101,relative_humidity_Psat:100}));
 assert.throws(()=>result('fan-efficiency',{fan_efficiency_Q:1,fan_efficiency_deltaP:400,fan_efficiency_P:100}));
});
test('mechanical models preserve zero and independent power/area scaling',()=>{
 assert.deepEqual(result('kinetic-energy',{kinetic_energy_m:2,kinetic_energy_v:6}),[36]);
 assert.deepEqual(result('normal-stress',{normal_stress_F:1000,normal_stress_A:0.02}),[50000]);
 assert.deepEqual(result('spring-force',{spring_force_k:1000,spring_force_x:0}),[0]);
 assert.throws(()=>result('young-modulus',{young_modulus_sigma:100,young_modulus_epsilon:0}));
});
