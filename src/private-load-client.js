// Access stays inside the parent. Neither the provider credential nor the login
// identifier is sent to a calculator frame or written to browser storage.
export function privateLoadClient(access,send) {
  return async (operation,payload={})=>{
    const before=access();
    if(!before.allowed||!before.owner||!before.loginNonce||
      !['project-list','project-read','project-save','project-delete'].includes(operation))
      throw Error('unauthorized');
    const {response,result}=await send({step:'workspace',operation,payload,
      userId:before.owner,loginNonce:before.loginNonce});
    const after=access();
    if(!after.allowed||after.owner!==before.owner||after.loginNonce!==before.loginNonce||
       after.epoch!==before.epoch)throw Error('account-changed');
    if(!response.ok||result?.ok!==true)throw Error(result?.error||'unavailable');
    return result;
  };
}
