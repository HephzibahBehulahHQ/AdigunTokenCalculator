import {readFile} from 'node:fs/promises';
import {calculatorSearchIndex,calculatorSearchScore,normalizeDirectorySearch} from '../src/calculator-directory.js';
import test from 'node:test';import assert from 'node:assert/strict';import {ELECTRICAL_INVERSE_MODELS as models,ELECTRICAL_INVERSE_ROUTES as routes,calculateElectricalInverse as run} from '../src/electrical-inverse-models.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<=Math.max(1e-12,Math.abs(b)*1e-12),`${a} != ${b}`);
const goldens={'electrical-duration':['durationHours',2],"db-to-power-ratio":["powerRatio", 100],"db-to-voltage-ratio":["voltageRatio", 10],"dbm-to-milliwatts":["powerMilliwatts", 0.001],"milliwatts-to-dbm":["powerLevelDbm", -30],"pressure-to-spl":["soundLevelDbSpl", 93.97940008672037],"spl-to-pressure":["rmsPressurePa", 2e-05],
 "adc-code-voltage":["lowerVolts",1.65],"logic-threshold-check":["isLow",false],"resistor-tolerance-range":["minimumOhms",950],"ntc-beta-resistance":["resistanceOhms",10000],"ntc-beta-temperature":["temperatureCelsius",25],"rectangular-pulse-energy":["energyJoules",.48],"rectangular-pulse-i2t":["ampereSquaredSeconds",10],
 "active-demand-factor":["demandFactor", 0.6],
 "absolute-tolerance-band":["lower", 95],
 "signed-baseline-change":["changePercent", 25],
 "gross-period-roi":["roiPercent", 20],
 "supplied-z-score":["zScore", 1.5],
 "byte-unit-comparison":["kibibytes", 1024],
 "pixel-aspect-ratio":["reducedWidth", 16],
 "right-triangle-hypotenuse":["hypotenuseMetres", 5],
 "sphere-volume-radius":["volumeM3", 33.510321638291124],
 "missing-row-rate":["missingPercent", 5],
 "duplicate-row-rate":["duplicatePercent", 10],
 "distinct-value-rate":["distinctPercent", 90],
 "supplied-min-max-scaling":["scaledValue", 0.25],
 "equal-outcome-probability":["probability", 0.3333333333333333],
 "exact-combinations":["exactCount", "2598960"],
 "exact-permutations":["exactCount", "311875200"],
 "pull-down-leakage-limit":["maximumOhms", 800000],
 "pull-down-chosen-check":["maximumOhms", 800000],
 'transformer-secondary-turns':['secondaryTurns',104.34782608695652],
 'transformer-secondary-current':['secondaryCurrent',20],
 'three-phase-line-current':['lineCurrent',18.042195912175806],
 'motor-input-power':['inputPower',1000],
 'motor-output-power':['outputPower',800],
 'electrical-work':['energyJoules',6000],
 'electrical-power':['powerWatts',100],
 'battery-capacity':['capacityAh',6],
 'battery-c-rate':['cRate',.05],
 'battery-charge-time':['durationHours',20],
 'fluid-velocity':['speedMS',2],
 'flow-rate':['flowM3S',.02],
 'reactive-power':['reactivePower',600],
 'impedance-rx':['impedanceMagnitude',5],
 'current-linear-gain':['linearGain',-4],
 'voltage-linear-gain':['linearGain',-2],
 'power-linear-gain':['linearGain',5],
 'known-voltage-drop-percent':['voltageDropPercent',5],
 "diode-forward-power":["dissipationWatts", 0.04],
 "zener-no-load-resistor":["resistanceOhms", 690],
 "duty-from-timing":["dutyPercent", 20],
 "pwm-average-voltage":["averageVoltageVolts", 3],
 "shaft-speed-from-power-torque":["shaftSpeedRpm", 954.929658551372],
 "gear-ratio-from-speeds":["speedRatio", 5],
 "generator-electrical-frequency":["electricalFrequencyHz", 50],
 "pv-instantaneous-power":["panelPowerWatts", 400],
 "rc-filter-cutoff":["cutoffHz", 159.15494309189535],
 "rl-filter-cutoff":["cutoffHz", 159.15494309189535],
 "opamp-non-inverting-gain":["voltageGain", 11],
 "opamp-inverting-gain":["voltageGain", -10],
 "inductive-reactance":["reactanceMagnitudeOhms", 31.415926535897935],
 "capacitive-reactance":["reactanceMagnitudeOhms", 3183.098861837907]
};
for(const[id,model]of Object.entries(models))test('actual electrical quantity model: '+id,()=>{
 const copy={...model.example},result=run(id,copy),[key,want]=goldens[id];if(['string','boolean'].includes(typeof want))assert.equal(result.results[key],want);else near(result.results[key],want);assert.deepEqual(copy,model.example);assert.equal(result.inputUnits[model.fields[0].key],model.fields[0].unit);
 assert.equal(model.title.split('|').length,4);assert.equal(model.scope.split('|').length,4);
 for(const field of model.fields){assert.equal(field.label.split('|').length,4);for(const value of['',null,undefined,NaN,Infinity,1e13,1e-100])assert.throws(()=>run(id,{...copy,[field.key]:value}),e=>e.field===field.key);if(field.min>=0)assert.throws(()=>run(id,{...copy,[field.key]:-1}),e=>e.field===field.key)}
 for(const output of model.outputs)assert.equal(output.label.split('|').length,4);
});
test('unit conversions and independent inverse relationships retain real quantities',()=>{
 const turns=run('transformer-secondary-turns',{primaryVoltage:230,secondaryVoltage:23,primaryTurns:1000});assert.equal(turns.results.secondaryTurns,100);
 const current=run('transformer-secondary-current',{primaryVoltage:230,secondaryVoltage:23,primaryCurrent:2});assert.equal(current.results.apparentPower,460);assert.equal(current.results.secondaryCurrent*23,460);
 const phase=run('three-phase-line-current',models['three-phase-line-current'].example);near(Math.sqrt(3)*400*phase.results.lineCurrent*.8,10000);near(phase.results.reactivePower,7500);
 const input=run('motor-input-power',{outputPower:800,efficiency:.8});near(input.results.lossPower,200);near(run('motor-output-power',{inputPower:input.results.inputPower,efficiency:.8}).results.outputPower,800);
 assert.equal(run('electrical-work',{activePower:1000,durationSeconds:3600}).results.energyKWh,1);assert.equal(run('battery-capacity',{currentAmps:2,durationHours:3}).results.chargeCoulombs,21600);
 assert.equal(run('reactive-power',{apparentPower:0,activePower:0}).results.reactivePower,0);assert.equal(run('motor-output-power',{inputPower:1000,efficiency:0}).results.outputPower,0);
 assert.equal(run('battery-c-rate',{currentAmps:0,capacityAh:100}).results.cRate,0);assert.equal(run('fluid-velocity',{flowM3S:0,areaM2:.01}).results.speedMS,0);
});
test('physical undefined cases and invalid model IDs cannot yield plausible answers',()=>{
 for(const[id,patch]of [['three-phase-line-current',{powerFactor:0}],['three-phase-line-current',{powerFactor:1.1}],['transformer-secondary-current',{secondaryVoltage:0}],['transformer-secondary-turns',{primaryTurns:.5}],['motor-input-power',{efficiency:0}],['motor-output-power',{efficiency:1.1}],['electrical-power',{durationSeconds:0}],['battery-c-rate',{capacityAh:0}],['battery-charge-time',{currentAmps:0}],['fluid-velocity',{areaM2:0}],['reactive-power',{activePower:1001}]])assert.throws(()=>run(id,{...models[id].example,...patch}));
 for(const id of['__proto__','constructor','unknown'])assert.throws(()=>run(id,{}),/inverse-model/);
 assert.equal(new Set(Object.values(routes).flat()).size,63);assert.equal(Object.keys(models).length,64);
});

test('new model names and translated quantities discover their existing workbench without duplicate cards',()=>{
 for(const [key,ids] of Object.entries(routes)){const index=calculatorSearchIndex({key,title:key,description:'',alternates:[],fields:[]});for(const id of ids){assert.ok(calculatorSearchScore(index,normalizeDirectorySearch(id))>0);for(const title of models[id].title.split('|'))assert.ok(calculatorSearchScore(index,normalizeDirectorySearch(title))>0)}}
});

test('supported small quantities stay nonzero and near-unit efficiency retains small losses',()=>{
 const small=run('electrical-work',{activePower:1e-12,durationSeconds:1e-12});assert.ok(small.results.energyJoules>0);assert.ok(small.results.energyKWh>0);
 const eta=1-Number.EPSILON,expected=1e-12*Number.EPSILON/eta,loss=run('motor-input-power',{outputPower:1e-12,efficiency:eta}).results.lossPower;assert.ok(loss>0);assert.ok(Math.abs(loss-expected)/expected<1e-12);
});

test('scoped source manifest maps all13 models to the correct existing parent and output',async()=>{
 const manifest=JSON.parse(await readFile(new URL('../docs/migrations/hallo/ELECTRICAL_INVERSE_MANIFEST.json',import.meta.url)));assert.equal(manifest.records.length,13);assert.equal(new Set(manifest.records.map(r=>r.sourceName)).size,13);
 for(const row of manifest.records){assert.ok(routes[row.nativeToolId].includes(row.modelId));assert.ok(models[row.modelId].outputs.some(output=>output.key===row.outputKey))}
});
