import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url)));const data=await read('../src/retained-reference-data.json'),manifest=await read('../docs/migrations/hallo/METHOD_REFERENCE_MANIFEST.json');
test('94 source-only method notes retain exact formula and guidance without fake calculation links',()=>{
 assert.equal(manifest.records.length,94);assert.equal(manifest.callableEntriesIncluded,0);assert.equal(data.records.length,285);assert.equal(new Set(manifest.records.map(r=>r.sourceName)).size,94);
 for(const row of manifest.records){const target=data.records.find(r=>r.id===row.targetRecord);assert.ok(target,row.sourceName);assert.ok(!target.tool&&!target.nativeToolId,'Reading is not executable');
  if(row.mergedIntoExistingReference){const note=target.retainedMethods.find(r=>r.title===row.sourceName);assert.equal(note.formula,row.formula);assert.equal(note.note,row.note)}else{assert.equal(target.formula,row.formula);assert.equal(target.summary,row.note);assert.equal(target.kind,'reference-only')}
 }
 assert.ok(!manifest.records.some(r=>r.sourceName==='Pull-Down Resistor'),'Callable source must not be demoted to a note');
 const loop=data.records.find(r=>r.id==='topic-loop-impedance');assert.equal(loop.formula,'Zloop = V/I');assert.match(loop.retainedMethods[0].formula,/Ze/);assert.notEqual(loop.formula,loop.retainedMethods[0].formula);
 assert.equal(data.records.filter(r=>r.title.toLowerCase()==='loop impedance').length,1);
 assert.equal(data.records.find(r=>r.id==='method-bayes-rule').formula,'P(A|B) = P(B|A)P(A)/P(B)');
 assert.ok(!manifest.records.some(r=>r.sourceName.startsWith('DHCP')),'DHCP belongs to CyberSpace');
});
test('original source rights remain exact and upstream identity is local metadata',async()=>{
 const raw=await readFile(new URL('../docs/migrations/hallo/ORIGINAL_SOURCE_RIGHTS.md',import.meta.url));assert.equal(createHash('sha256').update(raw).digest('hex'),'1baca09180f78982bfc450550265f5eac9bf72c0b48685c0e7c3e75ec1e980e0');
 const provenance=await read('../docs/migrations/hallo/SOURCE_PROVENANCE.json');assert.equal(provenance.donorCommit,'bfad3633b8f2ffcbe14935f3d0f03343a086e9bf');assert.equal(provenance.upstreamSourceReportedByDonor.commit,'4f3eba5fa8a13f62bf46cc845d2a7684d54cc23e');assert.match(provenance.rightsScope,/Commercial PDFs remain excluded/);
});
