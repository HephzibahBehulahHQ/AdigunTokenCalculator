import {utcDateMilliseconds as utc} from "./calendar.js";

const ok=n=>Number.isFinite(Number(n));const pos=n=>ok(n)&&Number(n)>0;const parts=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||"");if(!m)throw Error("date");const d=new Date(utc(+m[1],+m[2]-1,+m[3]));if(d.getUTCFullYear()!=+m[1]||d.getUTCMonth()!=+m[2]-1||d.getUTCDate()!=+m[3])throw Error("date");return{y:+m[1],m:+m[2],d:+m[3]};};const dim=(y,m)=>new Date(utc(y,m,0)).getUTCDate();
function sentenceCount(text) {
 const segmenter=typeof Intl.Segmenter==="function"?new Intl.Segmenter("en",{granularity:"sentence"}):null;
 return text.split(/\n\s*\n/).reduce((count,paragraph)=>{
  // Protect common titles and initials before a name. Sentence detection is
  // still an estimate: abbreviations can have different meanings by context.
  const prepared=paragraph
   .replace(/\b(?:Mr|Mrs|Ms|Mx|Dr|Prof|Rev|Hon|Sr|Jr|St|Hr|Fr)\.(?=\s+\p{L})/giu,match=>match.replaceAll(".","\u2060"))
   .replace(/\b(?:e\.\s*g|i\.\s*e|z\.\s*B|u\.\s*a)\.(?=\s+\p{L})/giu,match=>match.replaceAll(".","\u2060"))
   .replace(/(?<![\p{L}\p{N}])\p{Lu}\.(?=\s+(?:\p{Lu}\.|\p{Lu}[\p{L}\p{M}]+))/gu,match=>match.replace(".","\u2060"))
   .replace(/(?<=\d)\.(?=\d)/gu,"\u2060");
  const segments=segmenter?Array.from(segmenter.segment(prepared),item=>item.segment):(prepared.match(/[^.!?。！？]+(?:[.!?。！？]+|$)/gu)||[]);
  return count+segments.filter(segment=>/[\p{L}\p{N}]/u.test(segment)).length;
 },0);
}
export function stats(s){return{words:(s.trim().match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:['’][\p{L}\p{N}][\p{L}\p{N}\p{M}]*)*/gu)||[]).length,chars:[...s].length,noSpace:[...s].filter(c=>!(/\s/u).test(c)).length,sentences:sentenceCount(s),paragraphs:s.trim()?s.trim().split(/\n\s*\n/).filter(Boolean).length:0};}
export function age(birth,today=new Date()){const b=parts(birth),t={y:today.getFullYear(),m:today.getMonth()+1,d:today.getDate()};if(utc(b.y,b.m-1,b.d)>utc(t.y,t.m-1,t.d))throw Error("future");let months=(t.y-b.y)*12+t.m-b.m;const ann=n=>{const y=b.y+Math.floor((b.m-1+n)/12),m=(b.m-1+n)%12+1;return{y,m,d:Math.min(b.d,dim(y,m))};};let a=ann(months);if(utc(a.y,a.m-1,a.d)>utc(t.y,t.m-1,t.d)){a=ann(--months);}return{years:Math.floor(months/12),months:months%12,days:Math.round((utc(t.y,t.m-1,t.d)-utc(a.y,a.m-1,a.d))/86400000)};}
export const bmi=(w,h,unit="metric")=>{w=Number(w);h=Number(h);if(!pos(w)||!pos(h))throw Error("number");if(unit==="imperial"){if(w>2204.62||h<12||h>118)throw Error("number");const kg=w*.45359237,metres=h*.0254;return kg/(metres*metres);}if(unit!=="metric"||w>1000||h<.3||h>3)throw Error("number");return w/(h*h);};
export function arithmetic(a,b,op){a=Number(a);b=Number(b);if(!ok(a)||!ok(b))throw Error("number");if(op==="divide"&&b===0)throw Error("zero");const v={add:a+b,subtract:a-b,multiply:a*b,divide:a/b,power:a**b}[op];if(!Number.isFinite(v))throw Error("number");return v;}
export function percent(mode,a,b){a=Number(a);b=Number(b);if(!ok(a)||!ok(b))throw Error("number");if(mode==="of"){
 const product=a*b,value=Number.isFinite(product)?product/100:(a/100)*b;
 if(!Number.isFinite(value))throw Error("number");return value;
}if(mode==="as"){if(!b)throw Error("zero");const value=a/b*100;if(!Number.isFinite(value))throw Error("number");return value;}if(mode==="change"){
 if(!a)throw Error("zero");
 const difference=b-a;
 // Opposite signed extremes can overflow the subtraction even when their
 // ratio is small. Retain direct subtraction for ordinary close values.
 const ratio=Number.isFinite(difference)?difference/Math.abs(a):b/Math.abs(a)-Math.sign(a);
 const value=ratio*100;if(!Number.isFinite(value))throw Error("number");return value;
}throw Error("number");}
export function temperature(v,dir){v=Number(v);if(!ok(v)||!["c","f"].includes(dir)||v<(dir==="c"?-273.15:-459.67))throw Error("absolute");const result=dir==="c"?v*(9/5)+32:(v-32)*(5/9);if(!Number.isFinite(result))throw Error("number");return result;}
export function bearing(lat,lon){lat=Number(lat);lon=Number(lon);if(!ok(lat)||!ok(lon)||lat< -90||lat>90||lon< -180||lon>180)throw Error("coordinates");const r=x=>x*Math.PI/180,a=r(lat),b=r(21.4225),dl=r(39.8262-lon),y=Math.sin(dl)*Math.cos(b),x=Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(dl);return(Math.atan2(y,x)*180/Math.PI+360)%360;}
export function loan(p,rate,years){
 p=Number(p);rate=Number(rate);years=Number(years);const n=years*12;
 if(!ok(p)||p<0||!ok(rate)||rate<0||!pos(years)||!Number.isSafeInteger(n)||n<=0)throw Error("number");
 rate/=1200;
 // log1p/expm1 preserve the denominator when the monthly rate is near zero.
 const factor=rate===0?1/n:rate/-Math.expm1(-n*Math.log1p(rate));
 const payment=rate===0?p/n:Math.max(p/n,p*factor);
 let total=rate===0?p:payment*n;
 // Retry only on overflow: multiplying a rounded payment can exceed the limit.
 if(!Number.isFinite(total)&&Number.isFinite(payment))total=p*(factor*n);
 // Nonnegative rates cannot reduce principal; remove tiny rounding artifacts.
 total=Math.max(p,total);const interest=total-p;
 if(![payment,total,interest].every(Number.isFinite))throw Error("number");
 return{payment,total,interest};
}
export function days(a,b){const x=parts(a),y=parts(b);return Math.abs(utc(y.y,y.m-1,y.d)-utc(x.y,x.m-1,x.d))/86400000;}
export const GRADE_POINTS=Object.freeze({A:4,"A-":3.7,"B+":3.3,B:3,"B-":2.7,"C+":2.3,C:2,"C-":1.7,"D+":1.3,D:1,"D-":.7,F:0});
export function gradeBreakdown(text,mode="gpa"){
 if(!["gpa","percentage"].includes(mode))throw Error("number");
 const rows=[];let totalCredits=0,weightedTotal=0;
 for(const line of String(text).trim().split(/\n/)){
  if(!line.trim())continue;
  const[rawGrade,rawCredits,...extra]=line.split(",").map(x=>x.trim());
  const grade=mode==="gpa"?rawGrade.toUpperCase():rawGrade;
  const value=mode==="gpa"?(Object.hasOwn(GRADE_POINTS,grade)?GRADE_POINTS[grade]:undefined):Number(rawGrade),credits=Number(rawCredits);
  if(extra.length||!rawGrade||!rawCredits||!pos(credits)||value===undefined||!ok(value)||value<0||(mode==="percentage"&&value>100))throw Error("number");
  const weighted=value*credits;totalCredits+=credits;weightedTotal+=weighted;
  if(![weighted,totalCredits,weightedTotal].every(Number.isFinite))throw Error("number");
  rows.push({grade,value,credits,weighted});
 }
 if(!rows.length||!pos(totalCredits))throw Error("number");
 const average=weightedTotal/totalCredits;if(!Number.isFinite(average))throw Error("number");
 return{rows,totalCredits,weightedTotal,average};
}
export function gpa(text){return gradeBreakdown(text).average;}
export function gpaPercentage(text){return gradeBreakdown(text,"percentage").average;}

export function fuel(d,e,p){
 d=Number(d);e=Number(e);p=Number(p);if(!ok(d)||d<0||!pos(e)||!ok(p)||p<0)throw Error("number");
 const litres=percent("of",e,d),cost=litres*p;
 if(!Number.isFinite(cost))throw Error("number");
 return{litres,cost};
}
export function fuelTrip(distance,efficiency,price,mode="metric",mpgType="us"){
 distance=Number(distance);efficiency=Number(efficiency);price=Number(price);
 if(!ok(distance)||distance<0||!pos(efficiency)||!ok(price)||price<0)throw Error("number");
 let litres,units,cost;
 if(mode==="metric"){({litres,cost}=fuel(distance,efficiency,price));units=litres;}
 else if(mode==="imperial"){
  if(!["us","uk"].includes(mpgType))throw Error("number");
  units=distance/efficiency;litres=units*(mpgType==="us"?3.785411784:4.54609);cost=units*price;
 }else throw Error("number");
 const distanceKm=mode==="metric"?distance:distance*1.609344;
 if(![litres,units,cost,distanceKm].every(Number.isFinite))throw Error("number");
 return{litres,fuelUnits:units,cost,unit:mode==="metric"?"L":"gal",priceUnit:mode==="metric"?"per litre":"per gallon",distanceKm};
}

export function unit(v,from,to,group){const t={length:{mm:.001,cm:.01,m:1,km:1000,mi:1609.344,ft:.3048,in:.0254},power:{W:1,kW:1000,MW:1e6},pressure:{Pa:1,kPa:1000,bar:100000},flow:{"m³/s":1,"L/s":.001,"m³/h":1/3600,"L/min":1/60000},mass:{kg:1,g:.001,lb:.45359237,oz:.028349523125},volume:{L:1,mL:.001,"US gal":3.785411784,"US qt":.946352946},area:{"m²":1,"ft²":.09290304,acre:4046.8564224,ha:10000},speed:{"km/h":1,mph:1.609344,"m/s":3.6},digital:{bit:1,byte:8,kB:8000,MB:8e6,GB:8e9,KiB:8192,MiB:8388608,GiB:8589934592}}[group];if(!t||!(from in t)||!(to in t)||!ok(v))throw Error("number");const result=Number(v)*(t[from]/t[to]);if(!Number.isFinite(result))throw Error("number");return result;}
export function zakat(v,r){
 if(!v||typeof v!=="object")throw Error("number");
 const values=["cash","gold","silver","investments"].map(k=>Number(v[k]??0));
 if(values.some(x=>!ok(x)||x<0))throw Error("number");
 const sum=values.reduce((a,b)=>a+b,0);r=Number(r);
 if(!Number.isFinite(sum)||!ok(r)||r<0)throw Error("number");
 return{assets:sum,due:percent("of",r,sum)};
}
export function practice(m,s,y){
 m=Number(m);s=Number(s);y=Number(y);if(!ok(m)||!ok(s)||!ok(y)||m<0||s<0||y<0)throw Error("number");
 const week=m*s,day=week/7,year=week*52,lifetime=year*y;
 if(![day,week,year,lifetime].every(Number.isFinite))throw Error("number");
 return{day,week,year,lifetime};
}
export function shares(total,s){
 total=Number(total);const a=String(s).split(",").map(x=>x.trim()===""?NaN:Number(x));
 if(!ok(total)||total<0||!a.length||a.some(x=>!ok(x)||x<0))throw Error("number");
 const sum=a.reduce((x,y)=>x+y,0);if(!Number.isFinite(sum))throw Error("number");
 return{total:sum,counts:a.map(x=>percent("of",x,total))};
}
export const MAX_DEMOGRAPHIC_INPUT_LENGTH=100_000;
export const MAX_DEMOGRAPHIC_ROWS=1_000;
export const MAX_DEMOGRAPHIC_SHARE_LENGTH=1_024;
function demographicsTooLarge(){const error=Error("demographics-too-large");error.code="demographics-too-large";return error;}
function decimalShare(text) {
 if(text.length>MAX_DEMOGRAPHIC_SHARE_LENGTH)throw demographicsTooLarge();
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(text))throw Error("number");
 const value=Number(text);if(!Number.isFinite(value)||value<0||value>100)throw Error("number");
 const [coefficient,exponent="0"]=text.toLowerCase().replace(/^\+/,"").split("e");
 let digits=coefficient.replace(".","").replace(/^[+-]?0*/,""),scale=(coefficient.split(".")[1]?.length||0)-Number(exponent);
 if(!digits)return{value:0,numerator:0n,scale:0};
 // Do not silently replace a genuine positive share with underflowed zero.
 if(value===0)throw Error("number");
 const trailing=digits.match(/0+$/)?.[0].length||0;
 if(trailing){digits=digits.slice(0,-trailing);scale-=trailing;}
 let numerator=BigInt(digits);
 if(scale<0){numerator*=10n**BigInt(-scale);scale=0;}
 if(numerator>100n*10n**BigInt(scale))throw Error("number");
 return{value,numerator,scale};
}
function decimalText(numerator,scale) {
 if(!scale)return String(numerator);
 const digits=String(numerator).padStart(scale+1,"0");
 return (digits.slice(0,-scale)+"."+digits.slice(-scale)).replace(/\.?0+$/,"");
}
export function demographics(total,entries){
 total=Number(total);if(!ok(total)||total<0)throw Error("number");
 const source=String(entries);if(source.length>MAX_DEMOGRAPHIC_INPUT_LENGTH)throw demographicsTooLarge();
 let sum=0n,scale=0;
 const lines=source.split(/\n/).map(x=>x.trim()).filter(Boolean);
 if(lines.length>MAX_DEMOGRAPHIC_ROWS)throw demographicsTooLarge();
 const rows=lines.map(line=>{
  const i=line.lastIndexOf(",");if(i<1)throw Error("number");
  const name=line.slice(0,i).trim(),parsed=decimalShare(line.slice(i+1).trim());if(!name)throw Error("number");
  const nextScale=Math.max(scale,parsed.scale);
  sum=sum*10n**BigInt(nextScale-scale)+parsed.numerator*10n**BigInt(nextScale-parsed.scale);scale=nextScale;
  return{name,share:parsed.value,count:percent("of",parsed.value,total)};
 });
 if(!rows.length)throw Error("number");
 const full=100n*10n**BigInt(scale),totalShareExact=decimalText(sum,scale);
 return{rows,totalShare:Number(totalShareExact),totalShareExact,shareStatus:sum<full?"below":sum>full?"above":"equal"};
}
export function compass(bearing){bearing=Number(bearing);if(!ok(bearing)||bearing<0||bearing>=360)throw Error("number");return ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"][Math.round(bearing/22.5)%16];}
export function recurringDate(date,today=new Date()){const p=parts(date),t={y:today.getFullYear(),m:today.getMonth()+1,d:today.getDate()};let y=t.y;let candidate={y,m:p.m,d:Math.min(p.d,dim(y,p.m))};if(utc(candidate.y,candidate.m-1,candidate.d)<utc(t.y,t.m-1,t.d)){y++;candidate={y,m:p.m,d:Math.min(p.d,dim(y,p.m))};}return{date:[String(candidate.y).padStart(4,"0"),String(candidate.m).padStart(2,"0"),String(candidate.d).padStart(2,"0")].join("-"),days:Math.round((utc(candidate.y,candidate.m-1,candidate.d)-utc(t.y,t.m-1,t.d))/86400000)};}
export function memory(value,operation,stored=0){
 value=Number(value);stored=Number(stored);
 if(!ok(value)||!ok(stored))throw Error("number");
 if(operation==="MC")return 0;
 if(operation==="MR")return stored;
 if(operation!=="M+"&&operation!=="M-")throw Error("operation");
 const next=operation==="M+"?stored+value:stored-value;
 if(!Number.isFinite(next))throw Error("number");
 return next;
}

export function sleep(time,mode,cycle,buffer){
cycle=Number(cycle);buffer=Number(buffer);
if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||!["bed","wake"].includes(mode)||!Number.isSafeInteger(cycle)||cycle<=0||!Number.isSafeInteger(buffer)||buffer<0||!Number.isSafeInteger(6*cycle+buffer))throw Error("number");
const base=time.split(":").reduce((h,x)=>h*60+Number(x),0);
return Array.from({length:6},(_,i)=>{const offset=((i+1)*cycle+buffer)%1440,minutes=base+(mode==="bed"?offset:-offset),n=((minutes%1440)+1440)%1440;return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");});
}

export function engineering(a,b,op){a=Number(a);b=Number(b);if(!ok(a))throw Error("number");let v;const angle=(a%360)*(Math.PI/180);
switch(op){
case"add":case"subtract":case"multiply":case"divide":case"power":case"modulo":if(op==="modulo"){if(!ok(b)||b===0)throw Error("zero");v=a%b;}else v=arithmetic(a,b,op);break;
case"percentOf":v=percent("of",a,b);break;
case"sqrt":if(a<0)throw Error("number");v=Math.sqrt(a);break;
case"sin":v=Math.sin(angle);break;
case"cos":v=Math.cos(angle);break;
case"tan":if(Math.abs(Math.cos(angle))<1e-12)throw Error("number");v=Math.tan(angle);break;
case"log":if(a<=0)throw Error("number");v=Math.log10(a);break;
case"ln":if(a<=0)throw Error("number");v=Math.log(a);break;
case"factorial":if(a<0||!Number.isInteger(a)||a>170)throw Error("number");v=1;for(let i=2;i<=a;i++)v*=i;break;
default:throw Error("number");
}
if(!Number.isFinite(v))throw Error("number");return v;
}
export function dateDifference(start,end,today=new Date()){
const a=parts(start),b=parts(end),x=utc(a.y,a.m-1,a.d),y=utc(b.y,b.m-1,b.d);
const fromToday=Math.round((y-utc(today.getFullYear(),today.getMonth(),today.getDate()))/86400000);return{days:Math.round((y-x)/86400000),direction:fromToday>0?"upcoming":fromToday<0?"elapsed":"today",fromToday};
}

export function populationEstimate(now=new Date()){
// Audited UN WPP 2024 World/Medium totals; see docs/POPULATION_AUDIT.md.
const baseline=8300678396,annualNet=baseline-8231613070;
const daysPerYear=(utc(2026,6,1)-utc(2025,6,1))/86400000;
const instant=now?.getTime?.();if(!Number.isFinite(instant))throw Error("date");
const elapsed=(instant-utc(2026,6,1))/86400000;
const perDay=annualNet/daysPerYear;
const estimate=baseline+elapsed*perDay;
return{estimate,rounded:Math.round(estimate/1000)*1000,baseline,perDay,baselineDate:"2026-07-01",annualNet};
}
