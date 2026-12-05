import {readFileSync,appendFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const productRepository='HephzibahBehulahHQ/AdigunTokenCalculator';
export function releaseCandidate(meta){
 if(meta.repository!==productRepository)throw Error('Production publication is restricted to the product repository.');
 let sha;
 if(meta.eventName==='workflow_dispatch'){
  if(meta.ref!=='refs/heads/main')throw Error('Manual publication requires main.');
  sha=meta.sha;
 }else if(meta.eventName==='workflow_run'){
  const run=meta.event?.workflow_run;
  if(run?.name!=='Build and test'||run.conclusion!=='success'||run.head_branch!=='main'||run.head_repository?.full_name!==productRepository||!['push','workflow_dispatch'].includes(run.event))throw Error('Publication requires a successful, trusted main verification.');
  sha=run.head_sha;
 }else throw Error('Unsupported publication event.');
 if(!/^[a-f0-9]{40}$/.test(sha||''))throw Error('A full verified source revision is required.');
 return sha;
}
export function verifyCurrentRelease(meta,currentMain,successfulRuns){
 const sha=releaseCandidate(meta);
 if(currentMain!==sha)throw Error('A newer main revision superseded this release; publish the current verified revision.');
 if(!Number.isInteger(successfulRuns)||successfulRuns<1)throw Error('Build and test must pass for this exact main revision.');
 return sha;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const meta={repository:process.env.GITHUB_REPOSITORY,eventName:process.env.GITHUB_EVENT_NAME,ref:process.env.GITHUB_REF,sha:process.env.GITHUB_SHA,event:JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8'))};
 const sha=releaseCandidate(meta),api=(endpoint,query)=>execFileSync('gh',['api',endpoint,'--jq',query],{encoding:'utf8'}).trim();
 const current=api(`repos/${productRepository}/git/ref/heads/main`,'.object.sha');
 const count=Number(api(`repos/${productRepository}/actions/workflows/ci.yml/runs?branch=main&head_sha=${sha}&status=success`,'.total_count'));
 verifyCurrentRelease(meta,current,count);
 if(process.env.RELEASE_SHA!==sha)throw Error('Checkout revision must match the verified release revision.');
 const checkout=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
 if(checkout!==sha)throw Error('The checkout does not match the verified source revision.');
 appendFileSync(process.env.GITHUB_ENV,`RELEASE_SHA=${sha}\n`);
 console.log('Verified current product source and successful main checks: '+sha);
}
