import{UNIT_EXPANSION}from'./unit-expansion.js';
// SI scale factors. Mechanical hp and metric PS are intentionally distinct.
const definitions={
 length:{m:1,km:1000,mi:1609.344,ft:.3048,in:.0254,mm:.001,cm:.01},
 mass:{kg:1,g:.001,lb:.45359237,oz:.028349523125},
 volume:{L:1,mL:.001,'US gal':3.785411784,'US qt':.946352946},
 area:{'m²':1,'ft²':.09290304,acre:4046.8564224,ha:10000},
 speed:{'km/h':1,mph:1.609344,'m/s':3.6},
 digital:{bit:1,byte:8,kB:8000,MB:8e6,GB:8e9,KiB:8192,MiB:8388608,GiB:8589934592},
 power:{W:1,kW:1000,MW:1e6,'hp (mechanical)':745.6998715822702,'PS (metric)':735.49875},
 pressure:{Pa:1,kPa:1000,bar:100000,psi:6894.757293168},
 flow:{'m³/s':1,'L/s':.001,'m³/h':1/3600,'L/min':1/60000},
 force:{N:1,kN:1000,lbf:4.4482216152605},
 torque:{'N·m':1,'ft·lbf':1.3558179483314004},
 energy:{J:1,kJ:1000,Wh:3600,kWh:3600000},
 rotationalFrequency:{Hz:1,rpm:1/60}
};
for(const[group,units]of Object.entries(UNIT_EXPANSION)){
 const existing=definitions[group]||{};
 for(const[symbol,factor]of Object.entries(units)){
  if(Object.hasOwn(existing,symbol))throw new Error(`Duplicate unit definition: ${group}/${symbol}`);
  if(!Number.isFinite(factor)||factor<=0)throw new Error(`Invalid unit factor: ${group}/${symbol}`);
 }
 definitions[group]={...existing,...units};
}
export const UNIT_DEFINITIONS=Object.freeze(Object.fromEntries(Object.entries(definitions).map(([group,units])=>[group,Object.freeze(units)])));
export const UNIT_CHOICES=Object.freeze(Object.fromEntries(Object.entries(UNIT_DEFINITIONS).map(([group,units])=>[group,Object.freeze(Object.keys(units))])));
export const UNIT_GROUPS=Object.freeze(Object.keys(UNIT_DEFINITIONS));
export function convertUnit(value,from,to,group){
 if(!Object.hasOwn(UNIT_DEFINITIONS,group))throw Error('number');
 const units=UNIT_DEFINITIONS[group];
 if(!Object.hasOwn(units,from)||!Object.hasOwn(units,to)||!['number','string'].includes(typeof value)||String(value).trim()==='')throw Error('number');
 const numeric=Number(value);if(!Number.isFinite(numeric)||(numeric===0&&/[1-9]/.test(String(value).split(/e/i)[0])))throw Error('number');
 const result=numeric*(units[from]/units[to]);
 if(!Number.isFinite(result)||(numeric!==0&&result===0))throw Error('number');
 return result;
}
