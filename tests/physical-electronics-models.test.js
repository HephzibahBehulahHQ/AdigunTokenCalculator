import test from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';import{calculateElectricalInverse as run,ELECTRICAL_INVERSE_ROUTES as routes}from'../src/electrical-inverse-models.js';import{PHYSICAL_ELECTRONICS_MODELS as models}from'../src/physical-electronics-models.js';import{calculatePracticalTool}from'../src/practical-tools.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<=Math.max(1e-14,Math.abs(b)*1e-12),`${a} != ${b}`);
test('device dissipation is shared without duplicate LED/diode cards; Zener needs actual voltage headroom',()=>{
 assert.equal(run('diode-forward-power',{forwardVoltageVolts:2,forwardCurrentAmps:.02}).results.dissipationWatts,.04);assert.equal(run('diode-forward-power',{forwardVoltageVolts:2,forwardCurrentAmps:0}).results.dissipationWatts,0);
 near(run('zener-no-load-resistor',{supplyVoltageVolts:12,zenerVoltageVolts:5.1,zenerCurrentAmps:.01}).results.resistanceOhms,690);
 for(const supply of[0,4,5.1])assert.throws(()=>run('zener-no-load-resistor',{supplyVoltageVolts:supply,zenerVoltageVolts:5.1,zenerCurrentAmps:.01}),e=>e.field==='supplyVoltageVolts');
 assert.throws(()=>run('zener-no-load-resistor',{supplyVoltageVolts:12,zenerVoltageVolts:5.1,zenerCurrentAmps:0}),e=>e.field==='zenerCurrentAmps');
});
test('duty fraction, percentage, mean voltage, RMS and heat have distinct physical meanings',()=>{
 const r=run('duty-from-timing',{onTimeSeconds:.002,periodSeconds:.01}).results;assert.equal(r.dutyPercent,20);assert.equal(r.dutyFraction,.2);
 assert.equal(run('duty-from-timing',{onTimeSeconds:0,periodSeconds:1}).results.dutyPercent,0);assert.equal(run('duty-from-timing',{onTimeSeconds:1,periodSeconds:1}).results.dutyPercent,100);
 assert.throws(()=>run('duty-from-timing',{onTimeSeconds:2,periodSeconds:1}),e=>e.field==='onTimeSeconds');assert.throws(()=>run('duty-from-timing',{onTimeSeconds:0,periodSeconds:0}));
 assert.equal(run('pwm-average-voltage',{dutyFraction:.25,supplyVoltageVolts:12}).results.averageVoltageVolts,3);const original=calculatePracticalTool('pwm-resistive-power',{pwmSupply:12,pwmDuty:25,pwmLoad:4},'en');assert.equal(original[0][1],6);assert.equal(original[1][1],9);
 assert.equal(run('pwm-average-voltage',{dutyFraction:0,supplyVoltageVolts:12}).results.averageVoltageVolts,0);assert.throws(()=>run('pwm-average-voltage',{dutyFraction:25,supplyVoltageVolts:12}));
});
test('mechanical speed ratios and synchronous generator frequency use real input roles',()=>{
 const rpm=run('shaft-speed-from-power-torque',{shaftPowerWatts:1000,shaftTorqueNm:10}).results.shaftSpeedRpm;near(rpm*2*Math.PI/60*10,1000);assert.throws(()=>run('shaft-speed-from-power-torque',{shaftPowerWatts:1000,shaftTorqueNm:0}));
 assert.equal(run('gear-ratio-from-speeds',{inputSpeedRpm:1500,outputSpeedRpm:300}).results.speedRatio,5);assert.throws(()=>run('gear-ratio-from-speeds',{inputSpeedRpm:0,outputSpeedRpm:300}));assert.throws(()=>run('gear-ratio-from-speeds',{inputSpeedRpm:300,outputSpeedRpm:0}));
 for(const[p,n,f]of[[2,3000,50],[4,1500,50],[6,1200,60],[128,0,0]])assert.equal(run('generator-electrical-frequency',{poleCount:p,rotorSpeedRpm:n}).results.electricalFrequencyHz,f);
 for(const poles of[0,1,3,2.5,130])assert.throws(()=>run('generator-electrical-frequency',{poleCount:poles,rotorSpeedRpm:1500}),e=>e.field==='poleCount');
});
test('instantaneous PV conversion and first-order filter constants preserve SI units',()=>{
 assert.equal(run('pv-instantaneous-power',{irradianceWm2:1000,activeAreaM2:2,conversionEfficiency:.2}).results.panelPowerWatts,400);assert.equal(run('pv-instantaneous-power',{irradianceWm2:0,activeAreaM2:2,conversionEfficiency:.2}).results.panelPowerWatts,0);assert.throws(()=>run('pv-instantaneous-power',{irradianceWm2:1000,activeAreaM2:2,conversionEfficiency:20}));
 for(const[id,values]of[['rc-filter-cutoff',{resistanceOhms:1000,capacitanceFarads:1e-6}],['rl-filter-cutoff',{resistanceOhms:100,inductanceHenries:.1}]]){const r=run(id,values);near(r.results.cutoffHz,159.15494309189535);near(r.results.timeConstantSeconds,.001);near(2*Math.PI*r.results.cutoffHz*r.results.timeConstantSeconds,1);assert.equal(r.resultUnits.cutoffHz,'Hz');assert.throws(()=>run(id,{...values,resistanceOhms:0}));}
});
test('amplifier inversion and both reactance branches are independently executable',()=>{
 assert.equal(run('opamp-non-inverting-gain',{feedbackOhms:10000,groundOhms:1000}).results.voltageGain,11);assert.equal(run('opamp-inverting-gain',{feedbackOhms:10000,inputOhms:1000}).results.voltageGain,-10);assert.ok(Object.is(run('opamp-inverting-gain',{feedbackOhms:0,inputOhms:1000}).results.voltageGain,0));
 assert.throws(()=>run('opamp-inverting-gain',{feedbackOhms:1000,inputOhms:0}));assert.throws(()=>run('opamp-non-inverting-gain',{feedbackOhms:1000,groundOhms:0}));
 near(run('inductive-reactance',{frequencyHz:50,inductanceHenries:.1}).results.reactanceMagnitudeOhms,31.415926535897935);assert.equal(run('inductive-reactance',{frequencyHz:50,inductanceHenries:0}).results.reactanceMagnitudeOhms,0);
 near(run('capacitive-reactance',{frequencyHz:50,capacitanceFarads:1e-6}).results.reactanceMagnitudeOhms,3183.098861837907);assert.throws(()=>run('capacitive-reactance',{frequencyHz:50,capacitanceFarads:0}));
});
test('manifest deduplicates device power and preserves both source reactance contracts without lost routes',async()=>{
 const m=JSON.parse(await readFile(new URL('../docs/migrations/hallo/PHYSICAL_ELECTRONICS_MANIFEST.json',import.meta.url)));assert.equal(m.records.length,15);assert.equal(new Set(m.records.map(r=>r.sourceName)).size,14);assert.equal(Object.keys(models).length,14);
 for(const row of m.records){assert.ok(routes[row.nativeToolId].includes(row.modelId));assert.ok(models[row.modelId].outputs.some(x=>x.key===row.outputKey));}
 assert.equal(new Set(m.records.filter(r=>['LED Power','Diode Power'].includes(r.sourceName)).map(r=>r.modelId)).size,1);assert.equal(m.records.filter(r=>r.sourceName==='Reactance').length,2);
 assert.equal(routes['engineering-plus-voltage-ratio-db'].length,6);assert.equal(routes['engineering-plus-rlc-impedance'].length,3);assert.equal(new Set(Object.values(routes).flat()).size,62);
});
