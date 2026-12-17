import {DCCircuitError} from './dc-circuit-model.js';

export const SIGNED_DC_PAIRS=Object.freeze(['VI','VR','IR','VP','IP']);
const fail=(code,field=null)=>{throw new DCCircuitError(code,field);};

// Signed two-known DC algebra, SI units, using the passive sign convention.
// R is an algebraic ratio; this does not validate a physical passive device.
// R/P alone cannot determine voltage/current orientation.
export function solveSignedDCCircuit(pair,data){
 if(pair==='RP')fail('orientation');
 if(!SIGNED_DC_PAIRS.includes(pair))fail('pair');
 const input={};
 for(const symbol of pair){
  const value=data?.[symbol];
  if(typeof value!=='number'||!Number.isFinite(value))fail('bounds',symbol);
  const magnitude=Math.abs(value);
  if(magnitude>1e12||(magnitude>0&&magnitude<1e-12))fail('bounds',symbol);
  input[symbol]=value;
 }
 let {V,I,R,P}=input,resistanceReason=null;
 const nonzero=symbol=>{if(input[symbol]===0)fail('nonzero',symbol);};
 switch(pair){
  case 'VI':
   P=V*I;R=I===0?null:V/I;
   if(R===null)resistanceReason=V===0?'undetermined':'open';
   break;
  case 'VR':nonzero('R');I=V/R;P=V*I;break;
  case 'IR':V=I*R;P=V*I;break;
  case 'VP':
   nonzero('V');I=P/V;R=I===0?null:V/I;
   if(R===null)resistanceReason='open';
   break;
  case 'IP':nonzero('I');V=P/I;R=V/I;break;
 }
 const result={known:pair,V,I,R,P,resistanceReason,referenceConvention:'signed-algebraic'};
 for(const symbol of ['V','I','R','P']){
  const value=result[symbol];
  if(value!==null&&(!Number.isFinite(value)||Math.abs(value)>Number.MAX_SAFE_INTEGER))fail('range');
  if(Object.is(value,-0))result[symbol]=0;
 }
 return result;
}
