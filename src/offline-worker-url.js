export const COMPAT_OFFLINE_WORKER_FILE='offline-sw.js';
export const OWN_OFFLINE_WORKER_PATTERN=/^offline-sw(?:-[a-f0-9]{24})?\.js$/;
export function offlineWorkerFilename(version){return typeof version==='string'&&/^[a-f0-9]{24}$/.test(version)?`offline-sw-${version}.js`:COMPAT_OFFLINE_WORKER_FILE}
export function isOwnOfflineWorker(worker,scope){
 try{const base=new URL(scope),script=new URL(worker.scriptURL);return script.origin===base.origin&&!script.username&&!script.password&&!script.search&&!script.hash&&script.pathname.startsWith(base.pathname)&&OWN_OFFLINE_WORKER_PATTERN.test(script.pathname.slice(base.pathname.length))}catch{return false}
}
