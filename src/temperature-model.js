const model=(from,to,min,equation,calculate)=>Object.freeze({from,to,min,equation,calculate});
export const TEMPERATURE_MODELS=Object.freeze({
 c:model('°C','°F',-273.15,'T(°F) = T(°C) × 9/5 + 32',v=>v*(9/5)+32),
 f:model('°F','°C',-459.67,'T(°C) = (T(°F) − 32) × 5/9',v=>(v-32)*(5/9)),
 k:model('K','°C',0,'T(°C) = T(K) − 273.15',v=>v-273.15),
 ck:model('°C','K',-273.15,'T(K) = T(°C) + 273.15',v=>v+273.15),
 kf:model('K','°F',0,'T(°F) = T(K) × 9/5 − 459.67',v=>v*(9/5)-459.67),
 fk:model('°F','K',-459.67,'T(K) = (T(°F) + 459.67) × 5/9',v=>(v+459.67)*(5/9))
});
export const TEMPERATURE_DIRECTIONS=Object.freeze(Object.keys(TEMPERATURE_MODELS));
export function convertTemperature(value,direction){
 if(!Object.hasOwn(TEMPERATURE_MODELS,direction))throw Error('absolute');
 const definition=TEMPERATURE_MODELS[direction];
 if(!['number','string'].includes(typeof value)||String(value).trim()===''||!Number.isFinite(Number(value))||Number(value)<definition.min)throw Error('absolute');
 const result=definition.calculate(Number(value));
 if(!Number.isFinite(result))throw Error('number');
 return result;
}
