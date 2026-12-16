import test from 'node:test';import assert from 'node:assert/strict';import {unit} from '../src/calculators.js';import {calculatePracticalTool} from '../src/practical-tools.js';
test('expanded unit groups reproduce independent engineering reference factors',()=>{
 for(const [x,a,b,g,y]of [[1,'bar','kPa','pressure',100],[1,'kPa','bar','pressure',.01],[1,'kW','W','power',1000],[1000,'mm','m','length',1],[1,'L/s','m³/s','flow',.001],[1,'m³/h','L/min','flow',1000/60]])assert.ok(Math.abs(unit(x,a,b,g)-y)<1e-12);
 assert.throws(()=>unit(1,'bar','m','pressure'));assert.throws(()=>unit(Infinity,'bar','Pa','pressure'));
});
test('fractions, denominators and inconsistent powers fail before giving a plausible result',()=>{
 for(const pf of [-1,1.1,Infinity,''])assert.throws(()=>calculatePracticalTool('fundamentals-three-phase-power',{three_phase_power_VL:400,three_phase_power_IL:10,three_phase_power_PF:pf}));
 assert.throws(()=>calculatePracticalTool('fundamentals-power-factor',{power_factor_P:1000,power_factor_S:900}));
 assert.throws(()=>calculatePracticalTool('fundamentals-ohm-current',{ohm_current_V:12,ohm_current_R:0}));
 assert.throws(()=>calculatePracticalTool('fundamentals-battery-bank',{battery_bank_V:12,battery_bank_Ah:100,battery_bank_N:1.5}));
});
