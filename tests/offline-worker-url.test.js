import test from 'node:test';import assert from 'node:assert/strict';import {offlineWorkerFilename,isOwnOfflineWorker} from '../src/offline-worker-url.js';
const version='a'.repeat(24),scope='https://example.test/calculator/';
test('current builds use distinct worker filenames while preserving a compatibility endpoint',()=>{
 assert.equal(offlineWorkerFilename(version),'offline-sw-'+version+'.js');assert.notEqual(offlineWorkerFilename(version),offlineWorkerFilename('b'.repeat(24)));
 for(const legacy of[undefined,'','current','../other-worker','a'.repeat(25)])assert.equal(offlineWorkerFilename(legacy),'offline-sw.js');
});
test('ownership recognises compatibility and versioned workers only in this exact origin/scope',()=>{
 for(const name of['offline-sw.js',offlineWorkerFilename(version)])assert.equal(isOwnOfflineWorker({scriptURL:scope+name},scope),true);
 for(const url of['https://other.test/calculator/offline-sw.js','https://example.test/other/offline-sw.js',scope+'nested/offline-sw.js',scope+'offline-sw.js?other=1',scope+'offline-sw.js#other',scope+'offline-sw-not-a-build.js',scope+'other-worker.js','https://user:pass@example.test/calculator/offline-sw.js'])assert.equal(isOwnOfflineWorker({scriptURL:url},scope),false,url);
 assert.equal(isOwnOfflineWorker(null,scope),false);
});
