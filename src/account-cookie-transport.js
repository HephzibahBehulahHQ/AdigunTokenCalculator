// Cookies are shared across tabs. Serialize response cookie commits and fence stale UI publication.
export function createCookieTransport({storage=localStorage,locks=navigator.locks,fetcher=fetch.bind(globalThis),changed=()=>{}}={}){
 const key='hb-token-account-attempt-v1';if(!locks?.request)throw Error('account-locks-unavailable');
 const current=()=>storage.getItem(key)||'';
 return {key,async request(body){let attempt=current();if(['begin','verify','sign-out','cancel'].includes(body.step)){attempt=crypto.randomUUID();storage.setItem(key,attempt);changed(attempt);}return locks.request('hb-token-account-cookie-transport-v1',{mode:'exclusive'},async()=>{if(current()!==attempt)throw new DOMException('Stale account attempt','AbortError');const response=await fetcher('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(20000)});const result=await response.json();if(current()!==attempt)throw new DOMException('Stale account response','AbortError');return {response,result};});}};
}
