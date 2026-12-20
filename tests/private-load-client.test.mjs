import test from 'node:test';
import assert from 'node:assert/strict';
import {privateLoadClient} from '../src/private-load-client.js';
test('delayed cloud response never enters another workspace or a later login',async()=>{
  for(const delta of [{allowed:false},{owner:'other'},{loginNonce:'new'},{epoch:2}]){
    let state={owner:'first',loginNonce:'initial',epoch:1,allowed:true};
    let resolve;
    const run=privateLoadClient(()=>state,body=>{
      assert.equal(body.userId,'first');
      assert.equal(body.loginNonce,'initial');
      return new Promise(done=>{resolve=done;});
    });
    const pending=run('project-list');
    state={...state,...delta};
    resolve({response:{ok:true},result:{ok:true,projects:[{name:'Private'}]}});
    await assert.rejects(pending,/account-changed/);
  }
});
test('inactive workspace, non-load operations and missing login cannot send',async()=>{
  for(const state of [{allowed:false},{allowed:true,owner:'user'},{allowed:true,loginNonce:'nonce'}]){
    await assert.rejects(privateLoadClient(()=>state,()=>assert.fail())('project-list'),/unauthorized/);
  }
  await assert.rejects(privateLoadClient(()=>({allowed:true,owner:'user',loginNonce:'nonce'}),()=>assert.fail())('profile-read'),/unauthorized/);
});
