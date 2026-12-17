import test from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';import{convertUnit}from'../src/unit-definitions.js';import{calculatorSearchIndex,calculatorSearchScore,normalizeDirectorySearch,directoryTracks}from'../src/calculator-directory.js';
const manifest=JSON.parse(await readFile(new URL('../docs/migrations/hallo/PENDING_UNIT_BATCH.json',import.meta.url)));
test('61 source names use one canonical converter with independently specified numerical examples',()=>{
 assert.equal(manifest.nativeToolId,'units');assert.equal(manifest.newCards,0);assert.equal(manifest.records.length,61);assert.equal(new Set(manifest.records.map(r=>r.sourceName)).size,61);
 const index=calculatorSearchIndex({key:'units',title:'Unit converter',description:'',alternates:[],fields:[]});
 assert.equal(directoryTracks.flatMap(t=>t.groups.flatMap(g=>g.keys)).filter(k=>k==='units').length,1);
 for(const r of manifest.records){assert.equal(r.nativeToolId,'units');assert.ok(calculatorSearchScore(index,normalizeDirectorySearch(r.sourceName))>0,r.sourceName);const e=r.example,actual=convertUnit(e.value,e.fromUnit,e.toUnit,r.group);assert.ok(Math.abs(actual-e.expected)<=Math.max(1e-300,Math.abs(e.expected)*1e-12),`${r.sourceName}: ${actual} != ${e.expected}`);assert.ok(r.scope.length>30);}
});
test('nonlinear and unfinished quantity contracts are not closed by linear unit scaling',()=>{for(const name of['Sound Level Converter','Temperature Converter','dBm mW','mW dBm','Working Days','Business Hours','Engineering Notation','Specific Gravity','Thermal Resistance','Thermal Conductance'])assert.ok(!manifest.records.some(r=>r.sourceName===name));});
