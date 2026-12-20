import {test} from 'node:test';
import assert from 'node:assert/strict';
import {privateWorkspace} from '../cloudflare/private-workspace.mjs';
import {serializeLoadV2Profile} from '../src/tools/loadProfileStorage.js';
const env={SUPABASE_URL:'https://fixture.invalid',SUPABASE_PUBLISHABLE_KEY:'test'};
const userId=crypto.randomUUID(),loginNonce=crypto.randomUUID(),session_id=crypto.randomUUID();
const ticket={kind:'session',userId,loginNonce,expiresAt:Date.now()+60000,
  providerToken:'fixture.'+btoa(JSON.stringify({session_id})) +'.fixture'};
const data=JSON.parse(serializeLoadV2Profile([{name:'Fan',watts:100,hoursPerDay:4,quantity:3}]));
const document={schemaVersion:1,id:'fan',kind:'electrical-load',name:'Workshop',data};
const save={userId,loginNonce,operation:'project-save',payload:{id:'fan',document,expectedRevision:null}};
function transport(t,reply){
  return t.mock.method(globalThis,'fetch',async(url,init)=>{
    assert.equal(url.host,'fixture.invalid');
    if(url.pathname==='/auth/v1/user')return Response.json({id:userId,email_confirmed_at:'confirmed'});
    if(url.pathname.endsWith('_has_verified_product_session'))return Response.json(true);
    assert.equal(url.pathname,'/rest/v1/rpc/adiguntokencalculator_workspace');
    return reply(JSON.parse(init.body));
  });
}
test('missing session, wrong login, foreign account, preview or invalid inputs make no requests',async t=>{
  const fetch=transport(t,()=>assert.fail());
  for(const entry of [null,{...ticket,loginNonce:null},{...ticket,expiresAt:1},{...ticket,providerToken:'bad'}])
    assert.equal((await privateWorkspace(env,entry,save)).error,'unauthorized');
  for(const patch of [{userId:crypto.randomUUID()},{loginNonce:crypto.randomUUID()}])
    assert.equal((await privateWorkspace(env,ticket,{...save,...patch})).error,'unauthorized');
  for(const patch of [{operation:'unknown'},{payload:{...save.payload,document:{...document,data:{...data,devices:null}}}},{operation:'profile-save',payload:{displayName:'A',avatar:'data:image/svg+xml;base64,YQ==',expectedRevision:null}}])
    assert.equal((await privateWorkspace(env,ticket,{...save,...patch})).error,'invalid');
  assert.equal((await privateWorkspace({...env,PRODUCT_ACCOUNT_PREFIX:'adiguntokencalculator_preview'},ticket,save)).error,'unavailable');
  assert.equal(fetch.mock.callCount(),0);
});
test('native load validation and verified owner pinning on write and reopen',async t=>{
  let posted;
  transport(t,body=>{
    posted=body;
    return Response.json({ok:true,project:{...body.payload,revision:7,privateField:'omit'}});
  });
  const result=await privateWorkspace(env,ticket,{...save,payload:{...save.payload,expected_owner:'foreign',document:{...document,extra:'omit'}}});
  assert.equal(result.ok,true);
  assert.deepEqual(posted,{operation:save.operation,expected_owner:userId,expected_session:session_id,payload:save.payload});
  assert.deepEqual(result.project.document,document);
  assert.equal(result.project.privateField,undefined);
});
test('conflicts, bad result IDs, rate limits and outages are distinct',async t=>{
  const responses=[Response.json({ok:false,error:'conflict'}),Response.json({ok:true,project:{id:'other',document,revision:1}}),new Response(null,{status:429}),new Response(null,{status:503})];
  transport(t,()=>responses.shift());
  for(const error of ['conflict','invalid-stored-document','wait-and-retry','unavailable'])
    assert.equal((await privateWorkspace(env,ticket,save)).error,error);
});
