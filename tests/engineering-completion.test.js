import test from 'node:test';import assert from 'node:assert/strict';import {calculatePracticalTool} from '../src/practical-tools.js';import {engineeringCompletion} from '../src/engineering-completion.js';
const run=(id,data)=>calculatePracticalTool('engineering-plus-'+id,data).map(x=>x[1]);
test('Hazen SI model has correct independent reference and dimensional scaling',()=>{
 const p={hazen_williams_L:100,hazen_williams_Q:.01,hazen_williams_C:100,hazen_williams_D:.1},h=run('hazen-williams',p)[0];assert.ok(Math.abs(h-3.091465608077309)<1e-12);
 assert.equal(run('hazen-williams',{...p,hazen_williams_L:200})[0],h*2);
 assert.ok(Math.abs(run('hazen-williams',{...p,hazen_williams_D:.2})[0]/h-2**-4.87)<1e-12);
 assert.equal(run('hazen-williams',{...p,hazen_williams_Q:0})[0],0);assert.throws(()=>run('hazen-williams',{...p,hazen_williams_D:0}));
});
test('imperial duct area has no incorrect extra minute conversion',()=>{assert.deepEqual(run('imperial-duct',{imperial_duct_Q:1000,imperial_duct_v:500}),[2]);});
test('zero measurements stay honest, while undefined relative ratios remain null',()=>{
 assert.deepEqual(run('measurement-error',{measurement_error_measured:0,measurement_error_reference:0}),[0,null,null]);
 assert.deepEqual(calculatePracticalTool('fundamentals-ohm-resistance',{ohm_resistance_V:5,ohm_resistance_I:0}).map(x=>x[1]),[null,0]);
 assert.deepEqual(run('inductor-voltage',{inductor_voltage_L:0.1,inductor_voltage_slope:0}),[0]);
 assert.throws(()=>run('conductance',{conductance_R:0}));assert.throws(()=>run('sensible-ratio',{sensible_ratio_sensible:20,sensible_ratio_total:10}));
});
test('all completion models carry four complete locale contracts, including the actual equation',()=>{
 for(const tool of Object.values(engineeringCompletion)){
 assert.equal(tool.title.split('|').length,4);assert.equal(tool.description.split('|').length,4);
 assert.ok(tool.description.split('|').every(x=>x.includes('=')));
 for(const field of tool.fields)assert.equal(field.label.split('|').length,4);
 for(const label of tool.outputs){assert.equal(label.split('|').length,4);assert.ok(label.split('|').every(Boolean));}
 }
});
