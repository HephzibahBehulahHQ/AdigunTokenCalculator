import {connectOwnedWorkspace} from './account-workspace-bridge.js';
const accountMode=import.meta.env.VITE_PRODUCT_ACCOUNTS;
void(async()=>{
if(accountMode==='true'){
 if(new URL(location.href).searchParams.has('hb-workspace')){if(!connectOwnedWorkspace())await import('./main.js');}
 else{const{mountAccountWorkspaceShell}=await import('./account-workspace-shell.js');mountAccountWorkspaceShell();}
}else await import('./main.js');

})().catch(error=>{console.error('Account workspace could not start',error?.message);});
