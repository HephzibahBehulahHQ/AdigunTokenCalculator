// Ideal steady-state passive DC magnitudes, SI units. No AC/transient/device simulation.
export const DC_PAIRS=Object.freeze(['VI','VR','IR','VP','IP','RP']);
export const DC_UNITS=Object.freeze({V:'V',I:'A',R:'Ω',P:'W'});
export class DCCircuitError extends RangeError{constructor(code,field=null){super(code);this.field=field;}}
const fail=(code,field)=>{throw new DCCircuitError(code,field)};
export function solveDCCircuit(pair,data){
 if(!DC_PAIRS.includes(pair))fail('pair');
 const input={};for(const symbol of pair){const value=data?.[symbol];if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>1e12||value>0&&value<1e-12)fail('bounds',symbol);input[symbol]=value;}
 let {V,I,R,P}=input,resistanceReason=null;
 const positive=symbol=>{if(input[symbol]===0)fail('positive',symbol)};
 switch(pair){
 case'VI':P=V*I;R=I===0?null:V/I;if(R===null)resistanceReason=V===0?'undetermined':'open';break;
 case'VR':positive('R');I=V/R;P=V*I;break;
 case'IR':V=I*R;P=V*I;break;
 case'VP':positive('V');I=P/V;R=P===0?null:V/I;if(R===null)resistanceReason='open';break;
 case'IP':positive('I');V=P/I;R=V/I;break;
 case'RP':positive('R');I=Math.sqrt(P/R);V=Math.sqrt(P*R);break;
 }
 for(const value of [V,I,R,P])if(value!==null&&(!Number.isFinite(value)||value<0||value>Number.MAX_SAFE_INTEGER))fail('range');
 return {known:pair,V,I,R,P,resistanceReason};
}
