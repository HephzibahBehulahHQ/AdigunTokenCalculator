// Server adapter. The caller must open the HttpOnly envelope and enforce same-origin
// POST, request size, JSON and rate limits. No activation via this module alone.
import {confirmedIdentity, validIdentity} from './account-identity.mjs';
import {parseLoadV2Profile,serializeLoadV2Profile} from '../src/tools/loadProfileStorage.js';

const failure = error => ({ok:false,error});
const safeLabel = (s,max) => typeof s === 'string' && s.trim() && s.length<=max && !/[\x00-\x1f\x7f]/.test(s);
const requireValid = condition => { if (!condition) throw Error('Invalid document'); };
const revision = value => Number.isSafeInteger(value) && value>0;

export function loadDocument(input,id){
  requireValid(safeLabel(id,200) && input?.id===id && input.schemaVersion===1 &&
    input.kind==='electrical-load' && safeLabel(input.name,240) && input.data?.version===2);
  const {devices,settings,extensions}=parseLoadV2Profile(JSON.stringify(input.data));
  return {id,schemaVersion:1,kind:'electrical-load',name:input.name.trim(),
    data:JSON.parse(serializeLoadV2Profile(devices,settings,extensions))};
}

function requestPayload(operation,input){
  if(operation==='project-list'||operation==='profile-read') return {};
  const {expectedRevision,id}=input;
  if(operation.startsWith('project-')) requireValid(safeLabel(id,200));
  if(operation==='project-read') return {id};
  requireValid(revision(expectedRevision)||(expectedRevision===null&&operation.endsWith('-save')));
  switch(operation){
    case 'project-save': return {id,expectedRevision,document:loadDocument(input.document,id)};
    case 'project-delete': return {id,expectedRevision};
    case 'profile-delete': return {expectedRevision};
    case 'profile-save': {
      const {displayName,avatar}=input;
      requireValid(safeLabel(displayName,100) && (avatar===null ||
        (typeof avatar==='string' && avatar.length<=350000 && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(avatar))));
      return {displayName:displayName.trim(),avatar,expectedRevision};
    }
    default: throw Error('Unknown action');
  }
}

// JWT claims only bind the expected session. The provider verifies the token,
// and PostgreSQL independently checks the authenticated owner and product session.
function providerSession(token){
  const parts=token.split('.');
  if(parts.length!==3)return null;
  const encoded=parts[1].replace(/-/g,'+').replace(/_/g,'/');
  return JSON.parse(atob(encoded)).session_id;
}

export async function privateWorkspace(env,ticket,command){
  if((env.PRODUCT_ACCOUNT_PREFIX??'adiguntokencalculator')!=='adiguntokencalculator')
    return failure('unavailable');
  const current=()=>ticket?.kind==='session' && Number.isSafeInteger(ticket.expiresAt) &&
    ticket.expiresAt>Date.now() && validIdentity(ticket.userId) && validIdentity(ticket.loginNonce) &&
    command?.userId===ticket.userId && command.loginNonce===ticket.loginNonce;
  if(!current())return failure('unauthorized');
  let session;
  try {session=providerSession(ticket.providerToken);} catch {return failure('unauthorized');}
  if(!validIdentity(session))return failure('unauthorized');
  const {operation}=command;
  let payload;
  try {payload=requestPayload(operation,command.payload);} catch {return failure('invalid');}
  try {
    if(await confirmedIdentity(env,ticket)!==ticket.userId||!current())return failure('unauthorized');
    const response=await fetch(new URL('/rest/v1/rpc/adiguntokencalculator_workspace',env.SUPABASE_URL),{
      method:'POST',signal:AbortSignal.timeout(10000),redirect:'error',
      headers:{apikey:env.SUPABASE_PUBLISHABLE_KEY,Authorization:'Bearer '+ticket.providerToken,
        'Content-Profile':'public','Content-Type':'application/json'},
      body:JSON.stringify({operation,expected_owner:ticket.userId,expected_session:session,payload})
    });
    if(!current()||[401,403].includes(response.status))return failure('unauthorized');
    if(response.status===429)return failure('wait-and-retry');
    if(!response.ok)return failure('unavailable');
    const result=await response.json();
    if(!current())return failure('unauthorized');
    if(result?.ok!==true)return failure(['invalid','conflict','limit','not-found','unauthorized'].includes(result?.error)?result.error:'unavailable');
    if(operation==='project-read'||operation==='project-save'){
      const project=result.project;
      try{
        requireValid(project.id===payload.id && revision(project.revision));
        const document=loadDocument(project.document,payload.id);
        return {ok:true,project:{id:payload.id,name:document.name,document,revision:project.revision,updatedAt:project.updatedAt}};
      }catch{return failure('invalid-stored-document');}
    }
    if(operation==='project-list'){
      requireValid(Array.isArray(result.projects)&&result.projects.length<=25);
      return {ok:true,projects:result.projects.map(({id,name,revision:r,updatedAt})=>{
        requireValid(safeLabel(id,200)&&safeLabel(name,240)&&revision(r));
        return {id,name,revision:r,updatedAt};
      })};
    }
    if(operation==='profile-read'||operation==='profile-save'){
      if(operation==='profile-read'&&result.profile===null)return {ok:true,profile:null};
      const {displayName,avatar,revision:r,updatedAt}=result.profile;
      requireValid(revision(r));
      requestPayload('profile-save',{displayName,avatar,expectedRevision:r});
      return {ok:true,profile:{displayName,avatar,revision:r,updatedAt}};
    }
    return {ok:true};
  }catch{return failure('unavailable');}
}
