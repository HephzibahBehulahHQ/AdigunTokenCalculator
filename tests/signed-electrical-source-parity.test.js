import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {solveSignedDCCircuit} from '../src/signed-dc-circuit-model.js';
import {calculateElectricalInverse as run} from '../src/electrical-inverse-models.js';
const manifest=JSON.parse(await readFile(new URL('../docs/migrations/hallo/RETAINED_ENGINEERING_REFERENCE.json',import.meta.url)));
test('all eight signed donor counterexamples have actual native receivers with explicit Wh/hour normalization',()=>{
 assert.equal(manifest.sourceSha256,'5bc9f84c9b4b0e6a4dfa6be7fa20606b665eea4687cac9dbd985b746f84a19a4');
 assert.equal(manifest.sourceRetirementReady,true);assert.equal(manifest.pendingSignedCases.length,0);assert.equal(manifest.verifiedSignedCases.length,8);
 for(const row of manifest.verifiedSignedCases){
  let actual;
  if(row.receiver.kind==='signed-dc')actual=solveSignedDCCircuit(row.receiver.pair,row.input);
  else if(row.receiver.model==='electrical-work')actual={E:run('electrical-work',{activePower:row.input.P,durationSeconds:row.input.t*3600}).results.energyJoules/3600};
  else actual={t:run('electrical-duration',{energyWattHours:row.input.E,activePower:row.input.P}).results.durationHours};
  for(const[key,value]of Object.entries(row.expected))assert.equal(actual[key],value,row.sourceId+' '+key);
 }
});
