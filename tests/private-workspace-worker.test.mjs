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

test('Worker binds the account cookie to one provider session and one client login',async t=>{
  const {default:worker}=await import('../cloudflare/account.mjs');
  const config={...env,ACCOUNT_LIMITER:{limit:async()=>({success:true})},
    ACCOUNT_SECRET:crypto.randomUUID(),ACCOUNT_RPC_PROOF:crypto.randomUUID(),
    PRODUCT_ACCOUNT_PREFIX:'adiguntokencalculator',PRIVATE_LOAD_STORAGE:'enabled'};
  const origin='https://fixture.invalid';
  const email='reader@example.test';
  const user={id:userId,email,email_confirmed_at:'confirmed'};
  let reads=0,expiry={expires_in:90};
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.pathname==='/auth/v1/user')return Response.json(user);
    if(url.pathname==='/auth/v1/otp')return Response.json({});
    if(url.pathname==='/auth/v1/verify')return Response.json({user,...expiry,access_token:ticket.providerToken,refresh_token:'fixture'});
    if(url.pathname.endsWith('_workspace')){
      reads++;
      const body=JSON.parse(init.body);
      assert.equal(body.expected_owner,userId);
      assert.equal(body.expected_session,session_id);
      return Response.json({ok:true,projects:[]});
    }
    assert.match(url.pathname,/_(check_product_password|verify_product_session|has_verified_product_session)$/);
    return Response.json(true);
  });
  const post=(body,cookie='')=>worker.fetch(new Request(origin+'/api/account',{
    method:'POST',headers:{Origin:origin,Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify(body)
  }),config);
  const challenge=await post({step:'begin',mode:'sign-in',email,password:'fixture-only-12345'});
  const verified=await post({step:'verify',code:'123456'},challenge.headers.getSetCookie()[0].split(';')[0]);
  const cookie=verified.headers.getSetCookie()[1].split(';')[0];
  const lease=await verified.json();
  assert.equal(lease.remainingMs,90000);
  assert.equal(lease.privateStorageReady,true);
  assert.equal(JSON.stringify(lease).includes(ticket.providerToken),false);
  assert.equal((await (await post({step:'guest'},cookie)).json()).loginNonce,lease.loginNonce);
  const list={step:'workspace',operation:'project-list',userId,loginNonce:lease.loginNonce};
  assert.equal((await post(list)).status,403);
  assert.equal((await post({...list,loginNonce:crypto.randomUUID()},cookie)).status,401);
  assert.equal((await post({...list,userId:crypto.randomUUID()},cookie)).status,401);
  assert.equal(reads,0);
  assert.deepEqual(await (await post(list,cookie)).json(),{ok:true,projects:[]});
  assert.equal(reads,1);
  for(const [timing,status] of [[{},503],[{expires_at:1},401]]){
    expiry=timing;
    const start=await post({step:'begin',mode:'sign-in',email,password:'fixture-only-12345'});
    const denied=await post({step:'verify',code:'123456'},start.headers.getSetCookie()[0].split(';')[0]);
    assert.equal(denied.status,status);
    assert.equal((await denied.json()).privateSessionReady,undefined);
  }
  delete config.PRIVATE_LOAD_STORAGE;
  assert.equal((await post(list,cookie)).status,403);
  assert.equal(reads,1);
});
