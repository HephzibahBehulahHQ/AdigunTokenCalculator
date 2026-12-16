// Ideal positive passive components; inductors are explicitly uncoupled.
export const COMPONENT_UNITS=Object.freeze({R:'Ω',C:'µF',L:'mH'});
const scales=Object.freeze({R:1,C:1e-6,L:1e-3});
export class NetworkError extends RangeError{constructor(code,field){super(code);this.field=field;}}
const fail=(code,field)=>{throw new NetworkError(code,field);};
function sum(values){let result=0,correction=0;for(const value of values){const adjusted=value-correction,next=result+adjusted;correction=(next-result)-adjusted;result=next;}return result;}
export function solvePassiveNetwork(kind,connection,values){
 if(!Object.hasOwn(COMPONENT_UNITS,kind))fail('family','kind');
 if(!['series','parallel'].includes(connection))fail('connection','connection');
 if(!Array.isArray(values)||values.length<2||values.length>32)fail('count','values');
 values.forEach((value,index)=>{if(typeof value!=='number'||!Number.isFinite(value)||value<1e-12||value>1e12)fail('bounds',index);});
 const additive=kind==='C'?connection==='parallel':connection==='series';
 const minimum=Math.min(...values);
 const total=additive?sum(values):minimum/sum(values.map(value=>minimum/value));
 if(!Number.isFinite(total)||total<=0||total>Number.MAX_SAFE_INTEGER)fail('range','values');
 return {kind,connection,count:values.length,values:[...values],value:total,unit:COMPONENT_UNITS[kind],valueSI:total*scales[kind],unitSI:kind==='R'?'Ω':kind==='C'?'F':'H',equation:additive?`${kind}_eq = Σ ${kind}_i`:`1/${kind}_eq = Σ(1/${kind}_i)`,scope:'ideal-positive-uncoupled-passive-components'};
}
