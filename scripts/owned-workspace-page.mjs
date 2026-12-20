// Test adapter: exercise the active real native realm; account dialogs remain in the host.
const selector='#tc-workspaces>iframe:not([hidden]),#tc-workspaces:not(:has(iframe:not([hidden])))>iframe:last-child';
export function nativeWorkspacePage(outer,{required=false}={}){
 if(!required)return outer;const locator=()=>outer.frameLocator(selector);
 const call=async(method,args)=>{let last;for(let attempt=0;attempt<5;attempt++){try{await locator().locator('[data-owned-account]').waitFor({state:'attached'});const handle=await outer.locator(selector).elementHandle(),frame=await handle?.contentFrame();if(!frame){await outer.waitForTimeout(20);continue;}return await frame[method](...args);}catch(error){last=error;if(!/detached|context was destroyed|Frame was detached/i.test(error.message))throw error;}}throw last||Error('Native workspace document is not ready');};
 return new Proxy(outer,{get(target,key){if(key==='locator')return(value,...args)=>value.startsWith('dialog.product-account')||value.startsWith('#tc-account-dialog')?target.locator(value,...args):locator().locator(value,...args);if(key==='getByRole')return(...args)=>locator().getByRole(...args);if(key==='evaluate'||key==='waitForFunction')return(...args)=>call(key,args);const value=Reflect.get(target,key);return typeof value==='function'?value.bind(target):value;}});
}
