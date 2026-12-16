import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {directoryTracks} from '../src/calculator-directory.js';
const data=JSON.parse(fs.readFileSync(new URL('../src/retained-reference-data.json',import.meta.url)));const keys=new Set(directoryTracks.flatMap(t=>t.groups.flatMap(g=>g.keys)));
test('all retained non-cyber reading material has stable provenance and no fake tool links',()=>{
 assert.equal(data.records.length,192);assert.equal(new Set(data.records.map(r=>r.id)).size,192);assert.equal(data.records.filter(x=>x.id.startsWith('formula-')).length,33);
 for(const row of data.records){assert.ok(row.title&&row.source);if(row.tool)assert.ok(keys.has(row.tool),row.tool);if(row.url){const url=new URL(row.url);assert.equal(url.protocol,'https:');assert.ok(!url.username&&!url.password);}}
 assert.ok(data.records.some(x=>x.id==='resource-kaggle'));assert.ok(data.records.some(x=>x.id==='resource-allaboutcircuits'));assert.ok(data.records.some(x=>x.id==='resource-biblegateway'));assert.ok(data.records.some(x=>x.id==='topic-pandas'));assert.ok(!data.records.some(x=>x.id==='resource-pdfdrive'));
 assert.ok(!data.records.some(x=>x.id==='resource-nmap'||x.id==='resource-wireshark'));
});
