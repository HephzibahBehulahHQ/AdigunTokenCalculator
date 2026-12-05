import test from 'node:test';
import assert from 'node:assert/strict';
import {releaseCandidate,verifyCurrentRelease} from '../scripts/verified-production-release.mjs';
const sha='a'.repeat(40),repository='HephzibahBehulahHQ/AdigunTokenCalculator';
const event={repository,eventName:'workflow_run',ref:'refs/heads/main',sha:'b'.repeat(40),event:{workflow_run:{name:'Build and test',conclusion:'success',head_branch:'main',head_repository:{full_name:repository},event:'push',head_sha:sha}}};
test('publication selects the tested revision rather than a later workflow context SHA',()=>{assert.equal(releaseCandidate(event),sha);assert.equal(verifyCurrentRelease(event,sha,1),sha);});
test('forks, PR checks, failed builds and non-main runs cannot publish',()=>{
 for(const change of [{head_repository:{full_name:'someone/fork'}},{event:'pull_request'},{conclusion:'failure'},{head_branch:'feature'},{name:'Unrelated workflow'},{head_sha:'invalid'}])assert.throws(()=>releaseCandidate({...event,event:{workflow_run:{...event.event.workflow_run,...change}}}));
 assert.throws(()=>releaseCandidate({...event,repository:'someone/fork'}));
});
test('stale or unverified revisions cannot overwrite production',()=>{assert.throws(()=>verifyCurrentRelease(event,'c'.repeat(40),1));assert.throws(()=>verifyCurrentRelease(event,sha,0));});
test('manual publication requires main and successful checks for the same revision',()=>{
 const manual={repository,eventName:'workflow_dispatch',ref:'refs/heads/main',sha};assert.equal(verifyCurrentRelease(manual,sha,1),sha);assert.throws(()=>releaseCandidate({...manual,ref:'refs/heads/feature'}));assert.throws(()=>verifyCurrentRelease(manual,sha,0));
});
