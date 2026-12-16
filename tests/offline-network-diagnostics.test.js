import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {offlineNetworkDiagnostics} from '../scripts/offline-network-diagnostics.mjs';
const origin='https://product.example';
const hash=text=>createHash('sha256').update(text).digest('hex');
const request=(url,method='GET',reason='net::ERR_CONNECTION_RESET')=>({url:()=>url,method:()=>method,serviceWorker:()=>({}),failure:()=>({errorText:reason})});
const response=(url,text,status=200)=>({request:()=>request(url),status:()=>status,fromServiceWorker:()=>false,body:async()=>Buffer.from(text)});
test('offline diagnostics distinguish mismatched bytes, HTTP failures and worker request failures',async()=>{
 const d=offlineNetworkDiagnostics(origin,new Map([['/asset.js',hash('expected')],['/index.html',hash('html')]]));
 d.response(response(origin+'/asset.js','expected'));
 d.response(response(origin+'/asset.js','wrong bytes'));
 d.response(response(origin+'/index.html','unavailable',503));
 d.requestFailed(request(origin+'/index.html'));
 const rows=await d.snapshot();
 assert.equal(rows[0].shaMatches,true);assert.equal(rows[1].shaMatches,false);
 assert.equal(rows[2].status,503);assert.equal(rows[2].shaMatches,false);
 assert.equal(rows[3].networkError,'net::ERR_CONNECTION_RESET');
 assert.equal(rows[0].serviceWorkerOwned,true);
 assert.ok(rows.every(row=>!Object.hasOwn(row,'body')));
});
test('diagnostics exclude account data, writes, queries, unknown assets and other origins',async()=>{
 const d=offlineNetworkDiagnostics(origin,new Map([['/asset.js',hash('ok')]]));
 for(const url of [origin+'/api/account',origin+'/asset.js?token=private',origin+'/asset.js#private','https://other.example/asset.js',origin+'/unknown']){
  const r=response(url,'private');r.body=()=>{throw Error('must never read this body')};d.response(r);d.requestFailed(request(url));
 }
 const post=response(origin+'/asset.js','private');post.request=()=>request(origin+'/asset.js','POST');d.response(post);
 assert.deepEqual(await d.snapshot(),[]);
});
test('records are bounded, unreadable bodies are explicit and stop disables collection',async()=>{
 const d=offlineNetworkDiagnostics(origin,new Map([['/asset.js',hash('ok')]]));
 const r=response(origin+'/asset.js','ok');r.body=async()=>{throw Error('body unavailable')};d.response(r);
 for(let i=0;i<100;i++)d.requestFailed(request(origin+'/asset.js'));
 const rows=await d.snapshot();assert.equal(rows.length,3);assert.equal(rows[0].bodyReadable,false);
 d.stop();d.response(response(origin+'/asset.js','ok'));assert.equal((await d.snapshot()).length,3);
});
