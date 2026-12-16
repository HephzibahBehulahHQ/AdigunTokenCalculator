import test from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';import{calculateElectricalInverse as run,ELECTRICAL_INVERSE_ROUTES as routes}from'../src/electrical-inverse-models.js';import{ELECTRICAL_RATIO_MODELS as models}from'../src/electrical-ratio-models.js';
test('impedance retains the signs of supplied R/X but reports only the nonnegative magnitude',()=>{
 for(const r of[3,-3])for(const x of[4,-4])assert.equal(run('impedance-rx',{resistanceOhms:r,reactanceOhms:x}).results.impedanceMagnitude,5);
 assert.equal(run('impedance-rx',{resistanceOhms:0,reactanceOhms:0}).results.impedanceMagnitude,0);assert.ok(run('impedance-rx',{resistanceOhms:1e-12,reactanceOhms:-1e-12}).results.impedanceMagnitude>0);
});
test('all three linear gains use same-unit algebraic ratios, never a dB substitution',()=>{
 for(const[id,a,b,unit]of[['current-linear-gain','outputCurrentAmps','inputCurrentAmps','A'],['voltage-linear-gain','outputVoltageVolts','inputVoltageVolts','V'],['power-linear-gain','outputPowerWatts','inputPowerWatts','W']]){
  assert.equal(run(id,{[a]:10,[b]:2}).results.linearGain,5);assert.equal(run(id,{[a]:10,[b]:-2}).results.linearGain,-5);assert.equal(run(id,{[a]:-10,[b]:-2}).results.linearGain,5);assert.equal(run(id,{[a]:0,[b]:2}).results.linearGain,0);
  assert.equal(run(id,{[a]:1e-12,[b]:-1e-12}).results.linearGain,-1);assert.throws(()=>run(id,{[a]:1,[b]:0}),e=>e.field===b);assert.throws(()=>run(id,{[a]:-1e-100,[b]:1}),e=>e.field===a);
  const r=run(id,{[a]:10,[b]:2});assert.equal(r.inputUnits[a],unit);assert.equal(r.inputUnits[b],unit);assert.equal(r.resultUnits.linearGain,'1');
 }
});
test('known drop percent distinguishes voltage rise, zero, over-100% and undefined supply',()=>{
 for(const[drop,expected]of[[12,5],[-12,-5],[0,0],[480,200]])assert.equal(run('known-voltage-drop-percent',{voltageDropVolts:drop,supplyVoltageVolts:240}).results.voltageDropPercent,expected);
 for(const supply of[0,-1])assert.throws(()=>run('known-voltage-drop-percent',{voltageDropVolts:1,supplyVoltageVolts:supply}),e=>e.field==='supplyVoltageVolts');
});
test('five source contracts are explicitly mapped to their actual native modes and result units',async()=>{
 const m=JSON.parse(await readFile(new URL('../docs/migrations/hallo/ELECTRICAL_RATIO_MANIFEST.json',import.meta.url)));assert.equal(m.records.length,5);assert.equal(Object.keys(models).length,5);
 for(const row of m.records){assert.ok(routes[row.nativeToolId].includes(row.modelId));assert.ok(models[row.modelId].outputs.some(x=>x.key===row.outputKey));}
});
