import {isOwnedWorkspace,mountOwnedWorkspaceControls,connectOwnedWorkspace} from './account-workspace-bridge.js';
import {mountAccountWorkspaceShell} from './account-workspace-shell.js';
import {mountStudioShell} from './studio-shell.js';
import{formatUnitValue}from'./number-notation.js';
import{appendClassificationMatrix}from'./classification-matrix.js';
import{mountTextUtilities}from'./text-utility-ui.js';
import {mountPairedData} from './paired-data-ui.js';
import {mountElectricalInverses} from './electrical-inverse-ui.js';
import {mountClassification} from './classification-ui.js';
import {COUNT_FIELDS} from './classification-model.js';
import {classificationRows,classificationNote,classificationCopy} from './classification-copy.js';
import {TEMPERATURE_MODELS,TEMPERATURE_DIRECTIONS} from './temperature-model.js';
import {TEMPERATURE_COPY,mountTemperatureControls} from './temperature-controls.js';
import {mountPassiveNetwork} from './passive-network-ui.js';
import {UNIT_GROUPS} from './unit-definitions.js';
import {UNIT_COPY,mountUnitControls} from './unit-controls.js';
import {mountDCCircuit} from "./dc-circuit-ui.js";
import {mountScientificControls} from "./scientific-controls.js";
import {mountFrequencyPeriod} from "./frequency-period.js";
import {mountSignalWorkbench} from "./signal-workbench.js";
import {canonicalCalculatorKey} from "./calculator-aliases.js";
import {I} from "./i18n.js";
import "./copy.js";
import * as c from "./calculators.js";
import {tokenize,encodings,cancelTokenization} from "./tokenizer-client.js";
import * as a from "./additional.js";
import "./additional-i18n.js";
import {RESULT_COPY,RESULT_LABELS,resultText} from "./result-i18n.js";
import "./feature-i18n.js";
import {COMPLETION_COPY,completionText} from "./completion-i18n.js";
import {formatJsonAsync,cancelJsonWork} from "./json-client.js";
import {mountOfflineStatus} from "./offline.js";
import {normalizeHexColor,rgbToHex,hslToHex} from "./colors.js";
import {formatNumber} from "./format.js";
import {mountBacGate} from "./bac-gate.js";
import {errorFields,attachFormError,clearFormError} from "./form-errors.js";
import {createQr} from "./qr.js";
import {registerLoadCalculator,mountLoadCalculator} from "./tools/loadCalculatorUI.js";
import {calculatePracticalTool,practicalTools,registerPracticalCategories,registerPracticalTools} from "./practical-tools.js";
import {directoryLocation,directoryText} from "./calculator-directory.js";
import {mountCalculatorDirectory} from "./calculator-directory-ui.js";
import {ACCESSIBILITY_COPY} from "./accessibility-i18n.js";
import "./styles.css";
import { mountProductAccount } from "./product-account.js";
import { mountProductBot } from "./product-bot.js";
import {calculatorTask} from "./calculator-copilot.js";
import { mountCompanyFooter } from "./company-footer.js";

const accountMode = import.meta.env.VITE_PRODUCT_ACCOUNTS;
if(accountMode==='true'&&!new URL(location.href).searchParams.has('hb-workspace'))mountAccountWorkspaceShell();
else if(accountMode!=='true'||!connectOwnedWorkspace()){
mountStudioShell();
if (!isOwnedWorkspace() && (accountMode === "true" || accountMode === "optional")) {
  mountProductAccount({ requireAccess: accountMode === "true" });
}

const $=s=>document.querySelector(s),nav=$("#nav"),panel=$("#panel");
const main=$("#main");
const offlineStatus=mountOfflineStatus($("footer"),{language:"en"});
main.tabIndex=-1;
$("#categories").setAttribute("role","group");
$(".skip").addEventListener("click",event=>{
 event.preventDefault();
 main.focus();
 main.scrollIntoView({block:"start"});
});
let lang="en",active=-1,memoryValue=0,calculationRequest=0;
const keys=["token","math","text","temp","age","bmi","percent","world","demographics","practice","zakat","qibla","units","loan","dates","gpa","fuel","sleep","timezone","currency","inflation","tip","calories","pregnancy","water","bac","roman","bases","password","qr","hash","json","color","discount","recipe","holidays","morse","stats"];
registerLoadCalculator(keys);
const schema={
 token:[["text","textarea"],["encoding","select",encodings]],
 math:[["a","number"],["b","number"],["op","select",[["add","Add"],["subtract","Subtract"],["multiply","Multiply"],["divide","Divide"],["power","Power"],["percentOf","p% of x"],["modulo","Remainder"],["sqrt","Square root"],["sin","Sine (degrees)"],["cos","Cosine (degrees)"],["tan","Tangent (degrees)"],["log","Base-10 logarithm"],["ln","Natural logarithm"],["factorial","Factorial"]]]],
 text:[["text","textarea"]],
 temp:[["value","number"],["direction","select",TEMPERATURE_DIRECTIONS.map(direction=>[direction,TEMPERATURE_COPY.en.options[direction]])]],
 age:[["birth","date"]],
 bmi:[["unit","select",[["metric","Metric (kg, m)"],["imperial","Imperial (lb, in)"]]],["weight","number"],["height","number"]],
 percent:[["mode","select",[["of","X percent of Y"],["as","X as percent of Y"],["change","Percentage change"]]],["a","number"],["b","number"]],
 world:[],
 demographics:[["total","number"],["shares","textarea",null,`Christianity, 28.8
Islam, 25.6
Hinduism, 14.9
Buddhism, 4.1
Judaism, 0.2
Other religions (including folk/traditional), 2.2
Religiously unaffiliated, 24.2`]],
 practice:[["minutes","number"],["sessions","number"],["years","number"]],
 zakat:[["cash","number"],["gold","number"],["silver","number"],["investments","number"],["rate","number",null,"2.5"]],
 qibla:[["lat","number"],["lon","number"]],
 units:[["value","number"],["group","select",UNIT_GROUPS.map(group=>[group,UNIT_COPY.en.groups[group]])],["from","select"],["to","select"],["outputNotation","select",[["standard","Standard / automatic"],["scientific","Scientific notation"],["engineering","Engineering notation"]],"standard"],["significantDigits","number",null,6]],
 loan:[["principal","number"],["annualRate","number"],["term","number"]],
 dates:[["mode","select",[["difference","Date difference"],["annual","Annual event countdown"]]],["start","date"],["end","date"]],
 gpa:[["mode","select",[["scale4","4.0 grade scale"],["percentage","Percentage average"]]],["grades","textarea"]],
 fuel:[["mode","select",[["metric","Metric (km, L/100 km)"],["imperial","Imperial (miles, mpg)"]]],["distance","number"],["efficiency","number"],["mpgType","select",[["us","US mpg"],["uk","Imperial mpg"]]],["price","number"]],
 sleep:[["mode","select",[["bed","Wake times from bedtime"],["wake","Bedtimes from wake time"]]],["time","time",null,"22:30"],["cycle","number",null,"90"],["buffer","number",null,"15"]],

 timezone:[["dateTime","datetime-local",null,"2026-11-04T12:00"],["fromZone","select",["UTC","Europe/Berlin","Europe/London","Europe/Paris","Europe/Moscow","Africa/Lagos","Africa/Johannesburg","America/New_York","America/Chicago","America/Denver","America/Los_Angeles","America/Toronto","America/Sao_Paulo","Asia/Dubai","Asia/Kolkata","Asia/Singapore","Asia/Shanghai","Asia/Hong_Kong","Asia/Seoul","Asia/Tokyo","Australia/Perth","Australia/Sydney","Pacific/Auckland"].map(x=>[x,x]),"Europe/Berlin"],["toZone","select",["UTC","Europe/Berlin","Europe/London","Europe/Paris","Europe/Moscow","Africa/Lagos","Africa/Johannesburg","America/New_York","America/Chicago","America/Denver","America/Los_Angeles","America/Toronto","America/Sao_Paulo","Asia/Dubai","Asia/Kolkata","Asia/Singapore","Asia/Shanghai","Asia/Hong_Kong","Asia/Seoul","Asia/Tokyo","Australia/Perth","Australia/Sydney","Pacific/Auckland"].map(x=>[x,x]),"Africa/Lagos"]],
 currency:[["amount","number"],["fromCurrency","select",Object.keys(a.ECB_EUR_RATES).map(x=>[x,x]),"EUR"],["toCurrency","select",Object.keys(a.ECB_EUR_RATES).map(x=>[x,x]),"USD"],["rates","textarea",null,"EUR,1\nUSD,1.1267\nJPY,178.30\nCZK,24.309\nDKK,7.4738\nGBP,0.83460\nHUF,363.03\nPLN,4.3990\nRON,5.3440\nSEK,10.9718\nCHF,0.9188\nISK,136.80\nNOK,10.3970\nTRY,56.3598\nAUD,1.6061\nBRL,6.1579\nCAD,1.5701\nCNY,7.5177\nHKD,8.8399\nIDR,20425.83\nILS,3.5641\nINR,106.6318\nKRW,1508.18\nMXN,21.0086\nMYR,4.5789\nNZD,1.9988\nPHP,71.578\nSGD,1.4398\nTHB,37.902\nZAR,18.5404"]],
 inflation:[["amount","number"],["fromYear","number",null,"2020"],["toYear","number",null,"2026"],["annualRate","number",null,"2.5"]],
 tip:[["bill","number"],["tipRate","number",null,"10"],["taxRate","number",null,"0"],["people","number",null,"2"],["tipBasis","select",[["subtotal","Before tax"],["with-tax","After tax"]],"subtotal"],["rounding","select",[["nearest","Nearest cent"],["up","Round up"],["down","Round down"]],"nearest"]],
 calories:[["weightKg","number"],["heightCm","number"],["age","number"],["sex","select",[["male","Male"],["female","Female"]],"male"],["activity","select",[["sedentary","Sedentary"],["light","Light"],["moderate","Moderate"],["high","High"],["veryHigh","Very high"]],"moderate"],["proteinPct","number",null,"25"],["carbPct","number",null,"45"],["fatPct","number",null,"30"]],
 pregnancy:[["method","select",[["lmp","Last menstrual period"],["conception","Conception date"]],"lmp"],["inputDate","date"]],
 water:[["weightKg","number"],["lowMlPerKg","number",null,"30"],["highMlPerKg","number",null,"35"],["activityFactor","number",null,"1"],["climateFactor","number",null,"1"],["extraMl","number",null,"0"]],
 bac:[["weightKg","number"],["sex","select",[["male","Male"],["female","Female"]],"male"],["drinks","number"],["drinkMl","number",null,"330"],["abv","number",null,"5"],["hours","number",null,"0"]],
 roman:[["mode","select",[["toRoman","Integer to Roman"],["fromRoman","Roman to integer"]],"toRoman"],["value","text"]],
 bases:[["value","text"],["fromBase","number",null,"10"],["toBase","number",null,"16"]],
 password:[["passwordMode","select",[["generate","Generate"],["check","Check strength"]],"generate"],["length","number",null,"20"],["charset","select",[["all","All characters"],["letters","Letters only"],["alphanumeric","Letters and numbers"],["hex","Hexadecimal"]],"all"],["passwordInput","password"]],
 qr:[["text","textarea"]],
 hash:[["text","textarea"],["file","file"],["algorithm","select",[["SHA-256","SHA-256"],["SHA-1","SHA-1"],["MD5","MD5"]],"SHA-256"]],
 json:[["text","textarea"],["mode","select",[["pretty","Pretty print"],["minify","Minify"]],"pretty"]],
 color:[["colorMode","select",[["hex","HEX"],["rgb","RGB"],["hsl","HSL"]],"hex"],["foreground","text",null,"#000000"],["red","number",null,"0"],["green","number",null,"0"],["blue","number",null,"0"],["hue","number",null,"0"],["saturation","number",null,"0"],["lightness","number",null,"0"],["background","color",null,"#ffffff"]],
 discount:[["mode","select",[["forward","Discount a price"],["reverse","Find original price"]],"forward"],["price","number"],["discountPct","number"],["taxRate","number",null,"0"],["salePrice","number"]],
 recipe:[["text","textarea"],["fromServings","number"],["toServings","number"],["recipeUnits","select",[["keep","Keep entered units"],["small","Convert kg/L to g/mL"],["large","Convert g/mL to kg/L"]],"keep"]],
 holidays:[["year","number",null,"2026"],["region","select",[["US","United States"],["GB","United Kingdom"],["DE","Germany"],["NG","Nigeria"],["CA","Canada"]],"US"],["referenceZone","select",a.TIME_ZONES.map(zone=>[zone,zone]),"UTC"]],
 morse:[["text","textarea"],["direction","select",[["text","Text to Morse"],["morse","Morse to text"]],"text"]],
 stats:[["numbers","textarea"]]
};
registerPracticalCategories();
registerPracticalTools(keys,schema);

const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
const tr=()=>I[lang],label=k=>tr().fields[k]||k;
function option(select,value,text){const o=el("option","",text);o.value=value;select.append(o);}
function makeField(form,spec){const [key,type,opts,def]=spec,wrap=el("label","field");wrap.append(el("span","field-label",label(key)));let input;
 if(type==="select"){input=el("select");(opts||[]).forEach(([v,l])=>option(input,v,tr().options?.[key+":"+v]||tr().options?.[v]||l));}
 else if(type==="textarea"){input=el("textarea");input.rows=key==="text"?7:5;input.required=true;if(key==="shares")input.placeholder="Christianity, 30\nIslam, 25\nUnaffiliated, 20";}
 else{input=el("input");input.type=type;if(type==="number"){input.step="any";input.required=true;if(!["lat","lon","value","a","b"].includes(key))input.min="0";if(key==="lat"){input.min="-90";input.max="90";}if(key==="lon"){input.min="-180";input.max="180";}}else input.required=true;}
 input.name=key;if(def!==undefined)input.value=def;wrap.append(input);form.append(wrap);return input;}
const renderNav=mountCalculatorDirectory({
 keys,
 labels(position,language){
  return {title:I[language].names[position],description:I[language].descriptions[position],
    alternates:Object.values(I).map(copy=>copy.names[position])};
 },
 fields(key,language){
  return (schema[key]||[]).flatMap(([field])=>[I[language].fields[field]||"",I.en.fields[field]||""]);
 },
 getLanguage:()=>lang,
 openCalculator:key=>{location.hash="#/"+key;},
});
function out(k){if(RESULT_LABELS[lang]?.[k])return RESULT_LABELS[lang][k];if(tr().additionalOutputs?.[k])return tr().additionalOutputs[k];if(tr().outputs?.[k])return tr().outputs[k];if(k.startsWith("Category "))return (tr().outputs?.Category||"Category")+" "+k.slice(9);if(k.startsWith("After "))return (tr().outputs?.["After cycles"]||"After cycles")+" "+k.slice(6).replace(" cycles","");return k;}
function result(rows,note="",kind="status"){clearFormError(panel.querySelector("form"));panel.querySelector(".result")?.remove();const box=el("section","result");box.className="result "+(kind==="error"?"result-error":"");box.setAttribute("role",kind==="error"?"alert":"status");box.setAttribute("aria-live","polite");box.append(el("h3","",tr().result));rows.forEach(([k,v])=>{const r=el("div","result-row");r.append(el("span","",out(k)),el("strong","",String(v)));box.append(r);});if(note)box.append(el("p","notice",note));panel.append(box);return box;}
const fmt=(n,d=3,preserveSmall=false)=>formatNumber(n,lang,d,preserveSmall);
function errorResult(err,context={}){
 const form=context.form||panel.querySelector("form"),tool=context.tool||keys[active],data=context.data||(form?Object.fromEntries(new FormData(form)):{}),fields=err.field?[err.field]:errorFields(tool,err,data);
 const location=/^JSON syntax error at line (\d+), column (\d+)$/.exec(String(err?.message||""));
 let message=err?.message==="empty"?tr().empty:location?resultText(lang,"jsonSyntaxAt",{line:location[1],column:location[2]}):tr().invalid;
 if(err?.message==="classification-empty")message=classificationCopy(lang).empty;
 if(err?.message==="zero")message=resultText(lang,"nonzeroDivisor");
 if(err?.message==="future")message=resultText(lang,"futureDateError");
 if(err?.code==="json-too-large"||err?.message==="json-too-large")message=COMPLETION_COPY[lang].jsonTooLarge;
 if(err?.code==="statistics-too-large"||err?.message==="statistics-too-large")message=COMPLETION_COPY[lang].statisticsTooLarge;
 if(err?.code==="demographics-too-large"||err?.message==="demographics-too-large")message=COMPLETION_COPY[lang].demographicsTooLarge;
 if(err?.message==="worker unavailable")message=COMPLETION_COPY[lang].workerError;
 if(err?.message==="tokenizer unavailable")message=tr().tokenError||COMPLETION_COPY[lang].workerError;
 if(tool==="gpa"&&fields.includes("grades"))message=resultText(lang,data.mode==="percentage"?"gpaPercentError":"gpaGradeError");
 const box=result([["",message]],"","error"),messageNode=box.querySelector(".result-row strong");
 messageNode.id="calculator-error-"+(tool||"general");attachFormError(form,messageNode,fields);
}
function addCopyButton(container,text,labelText){const b=el("button","secondary",labelText);b.type="button";b.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(typeof text==="function"?text():text);b.textContent=tr().copied||"Copied";}catch{b.textContent=tr().copyFailed||"Copy unavailable";}});container.append(b);}
function foregroundColor(d){if(d.colorMode==="hex")return normalizeHexColor(d.foreground);if(d.colorMode==="rgb")return rgbToHex(d.red,d.green,d.blue);if(d.colorMode==="hsl")return hslToHex(d.hue,d.saturation,d.lightness);throw Error("number");}
async function execute(k,d,isCurrent){
 if(practicalTools[k]){const rows=calculatePracticalTool(k,d,lang);if(k==="classification-metrics"){appendClassificationMatrix(result(classificationRows(rows,lang),classificationNote(COUNT_FIELDS.reduce((sum,key)=>sum+Number(d[key]),0),lang)),Object.fromEntries(COUNT_FIELDS.map(key=>[key,Number(d[key])])),lang);}else result(rows.map(([name,value])=>[name,value===null?"—":fmt(value,3,true)]));return;}
 const T=tr(),N=T.notices,C=COMPLETION_COPY[lang];let rows=[],note="";
 switch(k){
 case"token":{
  if(!d.text)throw Error("empty");const r=await tokenize(d.text,d.encoding);if(!isCurrent())return;
  const box=result([["Tokens",r.ids.length],["Unicode code points",r.chars],[C.encoding,d.encoding],["Token IDs",""]],N.token),ids=box.querySelector(".result-row:last-of-type strong"),seg=el("div","segments"),preview=el("p","notice token-preview"),pager=el("div","actions");
  const pageSize=2000;let start=0;seg.setAttribute("aria-label",C.tokenPreview);preview.setAttribute("role","status");preview.setAttribute("aria-live","polite");
  const previous=addAction(pager,C.previous,()=>{start=Math.max(0,start-pageSize);draw();}),next=addAction(pager,C.next,()=>{start+=pageSize;draw();});
  function draw(){const end=Math.min(start+pageSize,r.ids.length);ids.textContent=r.ids.slice(start,end).join(", ")||"—";seg.replaceChildren();const fragment=document.createDocumentFragment();for(let index=start;index<end;index++){const piece=el("span","piece",r.pieces[index]);piece.title=C.tokenId+" "+r.ids[index];fragment.append(piece);}seg.append(fragment);preview.textContent=completionText(lang,"previewRange",{start:r.ids.length?start+1:0,end,total:r.ids.length});previous.disabled=start===0;next.disabled=end>=r.ids.length;pager.hidden=r.ids.length<=pageSize;preview.hidden=r.ids.length<=pageSize;}
  draw();box.append(preview,seg,pager);const actions=el("div","actions");addCopyButton(actions,()=>r.ids.join(", "),T.copyIds||"Copy token IDs");addCopyButton(actions,()=>r.pieces.join(""),T.copyText||"Copy reconstructed text");box.append(actions);return;
 }
 case"math":{const v=c.engineering(d.a,d.b,d.op);rows=[["Result",fmt(v,8)]];note=(N.math||"")+(d.op==="percentOf"?" "+resultText(lang,"engineeringPercentNotice"):"");break;}
 case"text":{if(!d.text)throw Error("empty");const r=c.stats(d.text);rows=[["Words",r.words],["Characters (Unicode code points)",r.chars],["Characters excluding whitespace",r.noSpace],["Sentences (estimate)",r.sentences],["Paragraphs",r.paragraphs],["Reading time at 200 wpm",fmt(r.words/200)+" min"]];note=T.textAssumption||"Sentence and reading-time counts are estimates; reading speed is 200 words per minute.";break;}
 case"temp":rows=[["Result",fmt(c.temperature(d.value,d.direction),4,true)+(" "+TEMPERATURE_MODELS[d.direction].to)]];break;
 case"age":{const today=new Date(),r=c.age(d.birth,today),reference=[String(today.getFullYear()).padStart(4,"0"),String(today.getMonth()+1).padStart(2,"0"),String(today.getDate()).padStart(2,"0")].join("-");rows=[["Years",r.years],["Months",r.months],["Days",r.days],["AgeReferenceDate",reference]];note=resultText(lang,"ageReferenceNotice");break;}
 case"bmi":rows=[["BMI",fmt(c.bmi(d.weight,d.height,d.unit))]];note=N.bmi;break;
 case"percent":rows=[["Result",fmt(c.percent(d.mode,d.a,d.b))+(d.mode==="of"?"":"%")]];note=d.mode==="of"?resultText(lang,"engineeringPercentNotice"):d.mode==="as"?resultText(lang,"percentageRatioNotice"):(T.percentageAssumption||"Percentage change is signed: increases are positive and decreases are negative.");break;
 case"world":{const r=c.populationEstimate(new Date());rows=[["Estimated population",fmt(r.rounded,0)],["Estimated net change per day",fmt(r.perDay,0)],["Reference baseline",fmt(r.baseline,0)+" · "+r.baselineDate],["Estimate timestamp UTC",new Date().toISOString()]];note=T.worldEstimateNotice||"Estimate, not live data. Linear interpolation from UN medium-variant mid-year projections.";break;}
 case"demographics":{const r=c.demographics(d.total,d.shares),decimal=new Intl.NumberFormat(lang).formatToParts(1.1).find(part=>part.type==="decimal")?.value||".",unchanged=d.shares.trim().replace(/\r\n/g,"\n")===schema.demographics[1][3];rows=r.rows.map(x=>[x.name,fmt(x.count,0)+" ("+fmt(x.share,2)+"%)"]);rows.push(["Entered percentage total",r.totalShareExact.replace(".",decimal)+"%"]);note=(unchanged?C.demographicsDefault:C.demographicsCustom)+" "+N.demographics+" "+resultText(lang,{below:"sharesBelow",above:"sharesAbove",equal:"sharesExact"}[r.shareStatus]);break;}
 case"practice":{const r=c.practice(d.minutes,d.sessions,d.years);rows=[["Daily average minutes",fmt(r.day)],["Weekly minutes",fmt(r.week)],["Annual hours",fmt(r.year/60)],["Lifetime hours",fmt(r.lifetime/60)]];note=T.practiceAssumption||"Annual projection assumes 52 weeks per year; daily value is a weekly average.";break;}
 case"zakat":{const r=c.zakat(d,d.rate),assetKeys=["cash","gold","silver","investments"];rows=[...assetKeys.map(key=>[T.fields[key],fmt(d[key],6,true)]),["Entered assets",fmt(r.assets)],["Applied rate",fmt(d.rate)+"%"],["Calculated amount",fmt(r.due)],[C.formula,assetKeys.map(key=>fmt(d[key],6,true)).join(" + ")+" = "+fmt(r.assets,6,true)+"; "+fmt(r.assets,6,true)+" × "+fmt(d.rate,6,true)+" / 100 = "+fmt(r.due,6,true)]];note=N.zakat;break;}
 case"qibla":{const b=c.bearing(d.lat,d.lon);rows=[["Initial bearing",fmt(b,1)+"°"],["Compass direction",c.compass(b)]];note=N.qibla;break;}
 case"units":rows=[["Converted value",formatUnitValue(c.unit(d.value,d.from,d.to,d.group),d.outputNotation||"standard",Number(d.significantDigits??6),lang)+" "+d.to]];break;
 case"loan":{const r=c.loan(d.principal,d.annualRate,d.term);rows=[["Monthly payment",fmt(r.payment)],["Total repayment",fmt(r.total)],["Total interest",fmt(r.interest)],["NumberOfPayments",Number(d.term)*12],["LoanFormula",Number(d.annualRate)/1200===0?"M = P / n":"M = P × r / (1 − (1 + r)^(-n))"]];note=(N.loan||"")+" "+(T.loanAssumption||"Assumes 12 monthly payments per year and a nominal annual rate divided monthly.")+" "+resultText(lang,"loanVariables");break;}
 case"dates":{if(d.mode==="annual"){const r=c.recurringDate(d.end);rows=[["Next occurrence",r.date],["Days until event",r.days]];}else{const r=c.dateDifference(d.start,d.end);rows=[["Calendar days (exclusive)",Math.abs(r.days)],["Countdown status",resultText(lang,r.direction)],["Days from today",r.fromToday]];}break;}
 case"gpa":{const r=c.gradeBreakdown(d.grades,d.mode==="scale4"?"gpa":d.mode),percentage=d.mode==="percentage";rows=[[percentage?"Weighted percentage average":"Weighted GPA (4.0 scale)",fmt(r.average,percentage?2:3)+(percentage?"%":"")],...r.rows.map((row,index)=>[resultText(lang,"weightedCourse",{index:index+1}),row.grade+" → "+fmt(row.value,6,true)+" × "+fmt(row.credits,6,true)+" = "+fmt(row.weighted,6,true)]),["WeightedTotal",fmt(r.weightedTotal,6,true)],["TotalCredits",fmt(r.totalCredits,6,true)],["WeightedFormula",fmt(r.weightedTotal,6,true)+" / "+fmt(r.totalCredits,6,true)+" = "+fmt(r.average,percentage?2:3)+(percentage?"%":"")]];note=percentage?T.gpaPercentageAssumption:T.gpaAssumption;break;}
 case"fuel":{const r=c.fuelTrip(d.distance,d.efficiency,d.price,d.mode,d.mpgType);rows=[["Fuel required",fmt(r.litres)+" L"],["Fuel units",fmt(r.fuelUnits,3)+" "+r.unit],["Estimated cost",fmt(r.cost)]];note=(N.fuel||"")+" "+(resultText(lang,d.mode==="imperial"?(d.mpgType==="us"?"fuelUS":"fuelImperial"):"fuelMetric"));break;}
 case"sleep":rows=c.sleep(d.time,d.mode,d.cycle,d.buffer).map((v,i)=>["After "+(i+1)+" cycles",v]);note=N.sleep;break;
 case"timezone":{const r=a.convertTimeZone(d.dateTime,d.fromZone,d.toZone,lang);rows=[["Converted",r.localFormatted],["Local ISO",r.local],["Source UTC offset",r.fromOffset],["Target UTC offset",r.toOffset],["Ambiguous",resultText(lang,r.ambiguous?"yes":"no")],["UTC instant",r.instant]];note=N.timezone;break;}
 case"currency":{const rates=a.parseCurrencyRates(d.rates);rows=[["Converted",fmt(a.convertCurrency(d.amount,d.fromCurrency,d.toCurrency,rates),4)+" "+d.toCurrency],["Rates last updated",a.ECB_RATES_DATE]];note=N.currency;break;}
 case"inflation":rows=[["Estimated value",fmt(a.inflationValue(d.amount,d.fromYear,d.toYear,d.annualRate),2)],["Years applied",Number(d.toYear)-Number(d.fromYear)]];note=N.inflation;break;
 case"tip":{const r=a.splitTip(d.bill,d.tipRate,d.taxRate,d.people,d.tipBasis,d.rounding);rows=[["Tip",fmt(r.tip,2)],["Tax",fmt(r.tax,2)],["Total",fmt(r.total,2)],["PerPerson",fmt(r.perPerson,2)]];note=N.tip;break;}
 case"calories":{const r=a.calorieTargets(d.weightKg,d.heightCm,d.age,d.sex,d.activity,d.proteinPct,d.carbPct,d.fatPct);rows=[["BMR",fmt(r.bmr,0)],["TDEE",fmt(r.tdee,0)],["Protein",fmt(r.proteinGrams,1)],["Carbohydrates",fmt(r.carbGrams,1)],["Fat",fmt(r.fatGrams,1)]];note=N.calories;break;}
 case"pregnancy":{const r=a.pregnancyEstimate(d.method,d.inputDate);rows=[["DueDate",r.dueDate],["Gestation",resultText(lang,"weeksDays",{weeks:r.gestationalWeeks,days:r.gestationalDays})],["Trimester",r.trimester],["Overdue",resultText(lang,r.overdue?"yes":"no")]];note=N.pregnancy;break;}
 case"water":{const r=a.waterRange(d.weightKg,d.extraMl,{lowMlPerKg:d.lowMlPerKg,highMlPerKg:d.highMlPerKg,activityFactor:d.activityFactor,climateFactor:d.climateFactor});rows=[["WaterLow",fmt(r.lowMl,0)],["WaterHigh",fmt(r.highMl,0)],[C.formula,fmt(d.weightKg)+" × ("+fmt(d.lowMlPerKg)+"–"+fmt(d.highMlPerKg)+") × "+fmt(d.activityFactor)+" × "+fmt(d.climateFactor)+" + ("+fmt(d.extraMl)+") mL"]];note=N.water;break;}
 case"bac":{const r=a.bloodAlcohol(d.weightKg,d.sex,d.drinks,d.drinkMl,d.abv,d.hours);rows=[["Ethanol",fmt(r.ethanolGrams,1)],["BAC",fmt(r.bacPercent,3)]];note=N.bac;break;}
 case"roman":{const v=d.mode==="toRoman"?a.toRoman(d.value):a.fromRoman(d.value);rows=[[d.mode==="toRoman"?"Roman":"Integer",v]];break;}
 case"bases":rows=[["Converted",a.convertBase(d.value,d.fromBase,d.toBase)],["Target base",d.toBase]];break;
 case"password":{if(d.passwordMode==="check"){
  const {scorePassword}=await import("./password-strength.js");if(!isCurrent())return;
  const r=scorePassword(d.passwordInput),patterns=r.patterns.map(pattern=>resultText(lang,Object.hasOwn(RESULT_COPY[lang],"pattern_"+pattern)?"pattern_"+pattern:"pattern_other"));
  rows=[["StrengthScore",r.score+"/4 · "+resultText(lang,"strength"+r.score)],["DetectedPatterns",patterns.join("; ")]];note=resultText(lang,"passwordStrengthNotice");break;
 }if(d.passwordMode!=="generate")throw Error("number");const r=a.generatePassword(d.length,d.charset);const box=result([["Password",r.password],["Entropy",fmt(r.entropyBits,1)]],N.password);const actions=el("div","actions");addCopyButton(actions,r.password,T.copyPassword||"Copy password");box.append(actions);return;}
 case"qr":{if(!d.text)throw Error("empty");const qr=createQr(d.text);const url=qr.createDataURL(6,4),box=result([["QR content",d.text]],N.qr);const img=el("img","qr-preview");img.alt=tr().qrPreviewAlt||"Generated QR code";img.src=url;box.append(img);const link=el("a","secondary",T.downloadQr||"Download QR code");link.href=url;link.download="adigun-qr-code.gif";box.append(link);return;}
 case"hash":{const file=d.file&&d.file.name?d.file:null;if(file&&file.size>25000000)throw Error("number");if(!file&&!d.text)throw Error("empty");const data=file?new Uint8Array(await file.arrayBuffer()):new TextEncoder().encode(d.text);if(!isCurrent())return;let digest;if(d.algorithm==="MD5")digest=a.md5Hex(data);else{const raw=await crypto.subtle.digest(d.algorithm,data);digest=[...new Uint8Array(raw)].map(x=>x.toString(16).padStart(2,"0")).join("");}rows=[["Hash",digest],["Input",file?file.name:resultText(lang,"textBytes",{count:fmt(data.length,0)})]];note=N.hash;break;}
 case"json":{const formatted=await formatJsonAsync(d.text,d.mode);if(!isCurrent())return;const box=result([["Formatted",formatted]],N.json);const actions=el("div","actions");addCopyButton(actions,formatted,T.copyResult||"Copy result");box.append(actions);return;}
 case"color":{const fg=foregroundColor(d),bg=d.background,rgb=a.parseHexColor(fg),hsl=a.rgbToHsl(rgb.r,rgb.g,rgb.b),ratio=a.contrastRatio(fg,bg);rows=[["HEX",fg.toUpperCase()],["RGB",rgb.r+", "+rgb.g+", "+rgb.b],["HSL",fmt(hsl.h,1)+"°, "+fmt(hsl.s,1)+"%, "+fmt(hsl.l,1)+"%"],["Contrast",fmt(ratio,2)+":1"],["AA",resultText(lang,ratio>=4.5?"pass":"fail")],["AAA",resultText(lang,ratio>=7?"pass":"fail")]];note=N.color;break;}
 case"discount":{if(d.mode==="reverse")rows=[["Original",fmt(a.originalPriceFromSale(d.salePrice,d.discountPct,d.taxRate),2)]];else{const r=a.discountPrice(d.price,d.discountPct,d.taxRate);rows=[["Discounted",fmt(r.discounted,2)],["Tax",fmt(r.tax,2)],["Total",fmt(r.total,2)],["Saved",fmt(r.saved,2)]];}note=N.discount;break;}
 case"recipe":{const r=a.scaleRecipe(d.text,d.fromServings,d.toServings,d.recipeUnits),formatted=r.join("\n");const box=result([["Scaled",formatted]],N.recipe);const actions=el("div","actions");addCopyButton(actions,formatted,T.copyResult||"Copy result");box.append(actions);return;}
 case"holidays":{const r=a.holidayCountdowns(d.year,d.region,d.referenceZone);rows=[[C.referenceDate,r.referenceDate+" · "+r.timeZone],...r.holidays.map(x=>[x.name,x.date+" · "+Math.abs(x.days)+" "+(x.days>=0?(T.daysAway||"days away"):(T.daysAgo||"days ago"))])];note=N.holiday;break;}
 case"morse":rows=[["Converted",a.translateMorse(d.text,d.direction)]];break;
 case"stats":{const r=a.summarizeNumbers(d.numbers);rows=[["Mean",fmt(r.mean,6)],["Median",fmt(r.median,6)],["Mode",r.mode.length?r.mode.map(value=>fmt(value,6)).join("; "):resultText(lang,"noUniqueMode")],["Minimum",fmt(r.min,6)],["Maximum",fmt(r.max,6)],["Range",fmt(r.range,6)],["PopulationVariance",fmt(r.populationVariance,6)],["SampleVariance",r.sampleVariance===null?resultText(lang,"singletonDeviation"):fmt(r.sampleVariance,6)],["PopulationSD",fmt(r.populationStdDev,6)],["SampleSD",r.sampleStdDev===null?resultText(lang,"singletonDeviation"):fmt(r.sampleStdDev,6)],["Count",r.count]];break;}

 }
 if(!isCurrent())return;const box=result(rows,note);if(k==="currency"){const p=el("p","notice");p.append(document.createTextNode((T.sourceLabel||"Source")+": "));const aLink=el("a","","European Central Bank reference rates (4 November 2026)");aLink.href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html";aLink.target="_blank";aLink.rel="noopener noreferrer";p.append(aLink);box.append(p);}if(k==="demographics"){const p=el("p","notice");p.append(document.createTextNode((T.sourceLabel||"Source")+": "));const a=el("a","", "Pew Research Center (2025; estimates for 2020)");a.href="https://www.pewresearch.org/religion/2025/06/09/how-the-global-religious-landscape-changed-from-2010-to-2020/";a.target="_blank";a.rel="noopener noreferrer";p.append(a);box.append(p);}
}
function addAction(container,text,fn,cls="secondary"){const b=el("button",cls,text);b.type="button";b.addEventListener("click",fn);container.append(b);return b;}
const workspaceCopy={
 en:{privacy:"Your text is processed in this browser.",empty:"Count tokens to see the breakdown here.",dark:"Dark mode"},
 de:{privacy:"Ihr Text wird in diesem Browser verarbeitet.",empty:"Zählen Sie Tokens, um hier die Aufschlüsselung zu sehen.",dark:"Dunkelmodus"},
 yo:{privacy:"A ń ṣàgbékalẹ̀ ọ̀rọ̀ rẹ nínú aṣàwákiri yìí.",empty:"Ka àwọn tókìnì láti rí àlàyé wọn níbí.",dark:"Ìrísí òkùnkùn"},
 pcm:{privacy:"Na inside dis browser we dey process your text.",empty:"Count tokens make you see how dem split here.",dark:"Dark mode"}
};
const themeButton=$("#theme");
function setTheme(dark){
 document.documentElement.dataset.theme=dark?"dark":"light";
 themeButton.setAttribute("aria-pressed",String(dark));
}
try{setTheme(localStorage.getItem("hb-calculator-theme")==="dark");}catch{setTheme(false);}
themeButton.addEventListener("click",()=>{
 const dark=themeButton.getAttribute("aria-pressed")!=="true";
 setTheme(dark);
 try{localStorage.setItem("hb-calculator-theme",dark?"dark":"light");}catch{}
});
let lastRenderedRoute;
let disposeSignal=()=>{};
function renderTool(){
 disposeSignal();disposeSignal=()=>{};
 lastRenderedRoute=location.hash;
 calculationRequest++;
 cancelTokenization();cancelJsonWork();
 const aside=$("aside");
 const home=active<0&&(!location.hash||location.hash==="#studio");
 if(active<0&&!home){delete panel.dataset.toolKey;panel.replaceChildren();aside.hidden=false;panel.hidden=true;return;}
 aside.hidden=!home;panel.hidden=false;
 const i=home?keys.indexOf("token"):active,k=keys[i];panel.dataset.toolKey=k;panel.replaceChildren();
 const back=el("button","secondary back-directory",tr().backToDirectory||"Back to all tools");back.type="button";back.addEventListener("click",()=>{location.hash="#/";});if(!home)panel.append(back);
 const head=el("div","tool-heading");head.append(el("p","eyebrow",directoryText(directoryLocation(k).group.label,lang)),el(home?"h1":"h2","",tr().names[i]),el("p","tool-description",tr().descriptions[i]));panel.append(head);head.querySelector("h1,h2").tabIndex=-1;
 if(k==="electrical-load"){mountLoadCalculator(panel,{lang});return;}
 if(k==="world"){const r=c.populationEstimate(new Date());const box=result([["Estimated population",fmt(r.rounded,0)],["Estimated net change per day",fmt(r.perDay,0)],["Reference baseline",fmt(r.baseline,0)+" · "+r.baselineDate]],tr().worldEstimateNotice||"Estimate, not live data. Population is linearly interpolated from two UN medium-variant mid-year estimates. Births, deaths and CO₂ are withheld until separately verified baselines are available.");const p=el("p","notice");p.append(document.createTextNode((tr().sourceLabel||"Source")+": "));const a=el("a","", "UN DESA — World Population Prospects 2024");a.href="https://population.un.org/wpp/";a.target="_blank";a.rel="noopener noreferrer";p.append(a);box.append(p);return;}
 const form=el("form","form"),inputs={};let bacConsent=null;(schema[k]||[]).forEach(s=>inputs[s[0]]=makeField(form,s));
 if(k==="token"){
  if(home)inputs.text.value="Hello world!";
  const privacy=el("p","notice token-privacy",workspaceCopy[lang].privacy);
  privacy.id="token-privacy";
  inputs.text.setAttribute("aria-describedby",privacy.id);
  inputs.text.closest(".field").after(privacy);
 }
 for(const field of practicalTools[k]?.fields||[]){
  const input=inputs[field.key];input.min=String(field.min);input.max=String(field.max);input.step=field.whole?"1":"any";
 }
 const C=COMPLETION_COPY[lang];
 const helpText={water:C.waterHelp,holidays:C.holidayHelp,qibla:C.qiblaLocation,zakat:C.zakatDefault,demographics:tr().demographicsSourceNote,json:C.jsonHelp,stats:C.statsHelp}[k];
 if(helpText){const help=el("p","notice form-help",helpText);help.id=k+"-help";panel.append(help);form.setAttribute("aria-describedby",help.id);}
 if(k==="timezone"){const now=new Date(),local=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,16);inputs.dateTime.value=local;}
 if(k==="inflation"){inputs.annualRate.min="-99.99";for(const key of ["fromYear","toYear"]){inputs[key].min="1800";inputs[key].max="2200";}}
 if(k==="tip")inputs.people.min="1";
 if(k==="water")inputs.extraMl.min="-2000";
 if(k==="calories"){inputs.age.min="18";inputs.age.max="120";inputs.weightKg.max="500";inputs.heightCm.max="280";}
 if(k==="bases"){for(const key of ["fromBase","toBase"]){inputs[key].min="2";inputs[key].max="36";}}
 if(k==="password"){
  inputs.length.min="8";inputs.length.max="128";inputs.length.step="1";
  inputs.passwordInput.maxLength=256;inputs.passwordInput.autocomplete="off";inputs.passwordInput.spellcheck=false;inputs.passwordInput.setAttribute("autocapitalize","none");
  const refresh=()=>{const checking=inputs.passwordMode.value==="check";for(const key of ["length","charset"]){inputs[key].closest(".field").hidden=checking;inputs[key].required=!checking;inputs[key].disabled=checking;}inputs.passwordInput.closest(".field").hidden=!checking;inputs.passwordInput.required=checking;inputs.passwordInput.disabled=!checking;if(!checking)inputs.passwordInput.value="";};
  inputs.passwordMode.addEventListener("change",()=>{calculationRequest++;panel.querySelector(".result")?.remove();refresh();});refresh();
 }
 if(k==="color"){
  const modes={hex:["foreground"],rgb:["red","green","blue"],hsl:["hue","saturation","lightness"]};let previousMode=inputs.colorMode.value;
  for(const key of modes.rgb){inputs[key].max="255";inputs[key].step="1";}inputs.hue.max="360";inputs.saturation.max="100";inputs.lightness.max="100";
  const refresh=()=>{for(const [mode,fields] of Object.entries(modes))for(const key of fields){const visible=inputs.colorMode.value===mode;inputs[key].closest(".field").hidden=!visible;inputs[key].required=visible;inputs[key].disabled=!visible;}};
  inputs.colorMode.addEventListener("change",()=>{
   try{const values=Object.fromEntries(Object.entries(inputs).map(([key,input])=>[key,input.value])),hex=foregroundColor({...values,colorMode:previousMode}),rgb=a.parseHexColor(hex),hsl=a.rgbToHsl(rgb.r,rgb.g,rgb.b);inputs.foreground.value=hex;for(const [key,value] of Object.entries({red:rgb.r,green:rgb.g,blue:rgb.b,hue:hsl.h,saturation:hsl.s,lightness:hsl.l}))inputs[key].value=String(Math.round(value*1e6)/1e6);}catch{}
   previousMode=inputs.colorMode.value;panel.querySelector(".result")?.remove();refresh();
  });refresh();
 }
 if(k==="holidays"){inputs.year.min="1583";inputs.year.max="4099";inputs.year.value=String(new Date().getFullYear());const zone=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC";if(![...inputs.referenceZone.options].some(item=>item.value===zone))option(inputs.referenceZone,zone,zone);inputs.referenceZone.value=zone;}
 if(k==="discount")inputs.discountPct.max="100";
 if(k==="bac"){const consent=el("div","field bac-consent");const warning=el("p","warning-text",tr().bacConsentWarning||"Educational estimate only. Never use this to decide whether to drive.");const label=el("label","consent-label");const check=el("input");check.type="checkbox";check.name="acknowledge";check.required=true;label.append(check,document.createTextNode(tr().bacConsent||"I understand this is educational only and will never use it to decide whether to drive."));consent.append(warning,label);form.append(consent);bacConsent={consent,checkbox:check};}
 if(k==="hash"){inputs.text.required=false;inputs.file.required=false;inputs.file.accept="*/*";const drop=inputs.file.closest(".field");drop.append(el("small","muted",tr().dropFileHint||"Or drop a file here (maximum 25 MB)."));drop.addEventListener("dragover",e=>{e.preventDefault();drop.classList.add("dragover");});drop.addEventListener("dragleave",()=>drop.classList.remove("dragover"));drop.addEventListener("drop",e=>{e.preventDefault();drop.classList.remove("dragover");const file=e.dataTransfer?.files?.[0];if(file){const transfer=new DataTransfer();transfer.items.add(file);inputs.file.files=transfer.files;inputs.file.dispatchEvent(new Event("change",{bubbles:true}));}});}
 if(k==="discount"){const refresh=()=>{const reverse=inputs.mode.value==="reverse";inputs.price.closest(".field").hidden=reverse;inputs.salePrice.closest(".field").hidden=!reverse;inputs.price.required=!reverse;inputs.salePrice.required=reverse;inputs.price.disabled=reverse;inputs.salePrice.disabled=!reverse;};inputs.mode.addEventListener("change",refresh);refresh();}
 if(k==="token"){
  const live=el("p","muted","");live.setAttribute("role","status");live.setAttribute("aria-live","polite");form.append(live);
  let seq=0;const update=async()=>{const id=++seq,text=inputs.text.value;if(!text){cancelTokenization();live.textContent=tr().tokenLiveEmpty||"Enter text to see a live token count.";return;}live.textContent=tr().tokenCounting||"Counting…";try{const r=await tokenize(text,inputs.encoding.value);if(id===seq&&form.isConnected)live.textContent=(tr().liveTokens||"Live token count")+": "+r.ids.length+" · "+r.chars+" "+C.codePoints;}catch(error){if(error.name!=="AbortError"&&id===seq&&form.isConnected)live.textContent=tr().tokenError||"Tokenizer could not initialise.";}};
  inputs.text.addEventListener("input",update);inputs.encoding.addEventListener("change",update);
  const quick=el("div","actions");addAction(quick,tr().clear||"Clear",()=>{inputs.text.value="";panel.querySelector(".result")?.remove();inputs.text.dispatchEvent(new Event("input",{bubbles:true}));});form.append(quick);
 }
 if(k==="math"){
  inputs.op.addEventListener("change",()=>clearFormError(form));
  mountScientificControls(form,inputs,lang);
  const copy=ACCESSIBILITY_COPY[lang],memoryBar=el("div","actions"),memoryStatus=el("p","muted memory-status");
  memoryBar.setAttribute("role","group");memoryBar.setAttribute("aria-label",copy.memoryControls);
  memoryStatus.setAttribute("role","status");memoryStatus.setAttribute("aria-live","polite");memoryStatus.setAttribute("aria-atomic","true");
  const announceMemory=(recalled=false)=>{memoryStatus.textContent=(recalled?copy.memoryRecalled:copy.memoryValue)+": "+fmt(memoryValue,12,true);};
  const memoryAction=(symbol,key,fn)=>{const button=addAction(memoryBar,symbol,fn);button.setAttribute("aria-label",copy[key]);button.title=copy[key];};
  const changeMemory=operation=>{
   try{memoryValue=c.memory(inputs.a.value,operation,memoryValue);clearFormError(form);panel.querySelector(".result-error")?.remove();announceMemory();}
   catch{errorResult(Error("number"),{form,tool:"math",data:{a:inputs.a.value,op:"add"}});}
  };
  memoryAction("M+","memoryAdd",()=>changeMemory("M+"));
  memoryAction("M−","memorySubtract",()=>changeMemory("M-"));
  memoryAction("MR","memoryRecall",()=>{inputs.a.value=String(c.memory(0,"MR",memoryValue));inputs.a.dispatchEvent(new Event("input",{bubbles:true}));announceMemory(true);});
  memoryAction("MC","memoryClear",()=>{memoryValue=c.memory(0,"MC",memoryValue);clearFormError(form);panel.querySelector(".result-error")?.remove();announceMemory();});
  memoryAction("C","clearOperands",()=>{inputs.a.value="";inputs.b.value="";calculationRequest++;clearFormError(form);panel.querySelector(".result")?.remove();});
  memoryAction("⌫","backspaceOperand",()=>{inputs.a.value=inputs.a.value.slice(0,-1);inputs.a.dispatchEvent(new Event("input",{bubbles:true}));});
  announceMemory();form.append(memoryBar,memoryStatus);
 }
 if(k==="bmi"){const refresh=()=>{const imp=inputs.unit.value==="imperial";inputs.weight.closest(".field").querySelector(".field-label").textContent=imp?tr().fields.weightImperial:tr().fields.weight;inputs.height.closest(".field").querySelector(".field-label").textContent=imp?tr().fields.heightImperial:tr().fields.height;};inputs.unit.addEventListener("change",refresh);refresh();}
 if(k==="units")mountUnitControls(form,inputs,lang);
 if(k==="temp")mountTemperatureControls(form,inputs,lang);
 if(k==="fuel"){const refresh=()=>{const imperial=inputs.mode.value==="imperial";inputs.mpgType.closest(".field").hidden=!imperial;inputs.mpgType.disabled=!imperial;inputs.distance.closest(".field").querySelector(".field-label").textContent=imperial?(tr().fields.distanceMiles||"Distance (miles)"):(tr().fields.distance||"Distance (km)");inputs.efficiency.closest(".field").querySelector(".field-label").textContent=imperial?(tr().fields.mpg||"Fuel economy (mpg)"):(tr().fields.efficiency||"Fuel use (L/100 km)");inputs.price.closest(".field").querySelector(".field-label").textContent=imperial?(tr().fields.priceGallon||"Price per gallon"):(tr().fields.price||"Price per litre");};inputs.mode.addEventListener("change",refresh);refresh();}
 if(k==="qibla"){const geo=el("div","actions");addAction(geo,tr().useLocation||"Use my location",()=>{if(!navigator.geolocation){errorResult(Error("geo"));return;}const request=++calculationRequest,isCurrent=()=>request===calculationRequest&&form.isConnected;navigator.geolocation.getCurrentPosition(p=>{if(!isCurrent())return;inputs.lat.value=p.coords.latitude.toFixed(6);inputs.lon.value=p.coords.longitude.toFixed(6);clearFormError(form);},()=>{if(isCurrent())errorResult(Error("geo"));});});form.append(geo);}
 if(k==="dates"){const refresh=()=>{const annual=inputs.mode.value==="annual";inputs.start.closest(".field").hidden=annual;inputs.start.required=!annual;inputs.start.disabled=annual;};inputs.mode.addEventListener("change",refresh);refresh();}
 if(k==="gpa"||k==="dates"){const mode=inputs.mode,dependent=inputs.grades?.closest(".field");if(mode&&dependent){const refresh=()=>{dependent.querySelector(".field-label").textContent=mode.value==="percentage"?(tr().fields.percentCredit||"Percentage, credits (one pair per line)"):(tr().fields.grades||"Grade, credits (one pair per line)");};mode.addEventListener("change",refresh);refresh();}}
 if(k==="gpa"){
  const details=el("details","grade-scale form-help"),table=el("table"),caption=el("caption","",C.gradeMapping),thead=el("thead"),header=el("tr"),body=el("tbody");
  details.append(el("summary","",C.gradeMapping),el("p","notice",C.gradeHelp));for(const name of [C.grade,C.points]){const cell=el("th","",name);cell.scope="col";header.append(cell);}thead.append(header);
  for(const [grade,value] of Object.entries(c.GRADE_POINTS)){const row=el("tr"),name=el("th","",grade);name.scope="row";row.append(name,el("td","",fmt(value,1)));body.append(row);}table.append(caption,thead,body);details.append(table);form.append(details);
 }
 const actions=el("div","actions"),go=el("button","primary",tr().calculate),reset=el("button","secondary",tr().reset);go.type="submit";reset.type="reset";actions.append(go,reset);form.append(actions);
 const processing=el("p","muted processing-status");processing.setAttribute("role","status");processing.setAttribute("aria-live","polite");processing.hidden=true;form.append(processing);
 const setBusy=busy=>{form.setAttribute("aria-busy",String(busy));processing.hidden=!busy;processing.textContent=busy?C.working:"";};
 const edited=e=>{calculationRequest++;clearFormError(form,e.target.name);panel.querySelector(".result")?.remove();setBusy(false);if(k==="json")cancelJsonWork();};form.addEventListener("input",edited);form.addEventListener("change",edited);
 form.addEventListener("submit",async e=>{e.preventDefault();if(k==="bac"&&form.dataset.bacApproved!=="true")return;clearFormError(form);if(!form.reportValidity())return;const request=++calculationRequest,isCurrent=()=>request===calculationRequest&&form.isConnected;const data=Object.fromEntries(new FormData(form));panel.querySelector(".result")?.remove();setBusy(true);try{await execute(k,data,isCurrent);}catch(err){if(err.name!=="AbortError"&&isCurrent())errorResult(err,{form,tool:k,data});}finally{if(isCurrent())setBusy(false);}});
 form.addEventListener("reset",e=>{e.preventDefault();if(k==="math")memoryValue=0;renderTool();if(!panel.querySelector("dialog[open]"))panel.querySelector('button[type="reset"]')?.focus();});
 if(k==="engineering-plus-frequency-period")mountFrequencyPeriod(form,inputs.frequency_period_f,lang);
 panel.append(form);
 mountElectricalInverses(panel,{language:lang,tool:k,form,inputs});
 mountDCCircuit(panel,{language:lang,tool:k,form,inputs});
 mountPassiveNetwork(panel,{language:lang,tool:k,form,inputs});
 mountPairedData(panel,{tool:k,language:lang,form,inputs});
 mountTextUtilities(panel,{tool:k,language:lang,form,inputs});
 mountClassification(panel,{language:lang,tool:k,form,inputs,renderCounts:report=>appendClassificationMatrix(result(classificationRows(calculatePracticalTool(k,report.counts,lang),lang),classificationNote(report.total,lang)),report.counts,lang)});
 if(k==="digital-sampling-rate")disposeSignal=mountSignalWorkbench(panel,{language:lang,form,inputs});
 if(k==="token"){
  const placeholder=el("div","token-placeholder");
  const preview=el("div","token-sample");
  preview.setAttribute("aria-hidden","true");
  ["Hello"," world","!"].forEach(piece=>preview.append(el("span","sample-piece",piece)));
  placeholder.append(preview,el("p","notice",workspaceCopy[lang].empty));
  panel.append(placeholder);
 }
 if(bacConsent)mountBacGate({panel,form,...bacConsent,copy:{title:resultText(lang,"bacDialogTitle"),continueLabel:resultText(lang,"bacDialogContinue"),cancelLabel:resultText(lang,"bacDialogCancel")},onCancel:()=>{location.hash="#/";}});
}
function setLang(v){lang=v;document.documentElement.lang=v;offlineStatus.setLanguage(v);$("#language-label").textContent=tr().language;$("#search-label").textContent=tr().search;themeButton.textContent=workspaceCopy[lang].dark;$("#welcome").textContent=tr().choose;$("#footer-privacy").textContent=tr().privacy;$("#third-party-notices").textContent=tr().thirdPartyNotices;const access=ACCESSIBILITY_COPY[lang];$(".skip").textContent=access.skipToTools;nav.setAttribute("aria-label",access.toolDirectory);$("#categories").setAttribute("aria-label",access.categoryFilter);renderNav();renderTool();window.dispatchEvent(new CustomEvent("calculator-language",{detail:v}));}
$("#language").addEventListener("change",e=>{setLang(e.target.value);try{localStorage.setItem("hb-calculator-language",e.target.value);}catch{}});
function routeIndex(){
 try{return keys.indexOf(canonicalCalculatorKey(decodeURIComponent(location.hash.replace(/^#\/?/,""))));}
 catch{return -1;}
}
window.addEventListener("hashchange",()=>{
 if(location.hash==="#landing"||location.hash===lastRenderedRoute)return;
 const previousKey=keys[active];active=routeIndex();renderTool();
 if(active>=0){if(!panel.querySelector("dialog[open]"))panel.querySelector("h2")?.focus();}
 else if(previousKey){const card=[...nav.querySelectorAll(".tool-card")].find(node=>node.dataset.toolKey===previousKey);(card||$("#search")).focus();}
});
async function runCalculatorTask(text){
 if(document.querySelector("#main").inert)return {ok:false,answer:"Sign in to continue in Calculator Studio. Your existing calculation is kept here."};
 const tools=keys.map((key,index)=>({key,names:[I.en.names[index],I[lang].names[index]].filter(Boolean)}));
 const task=calculatorTask(text,tools);if(!task)return null;
 if(task.type==='error')return {ok:false,answer:task.message};
 if(task.type==='read-result'){const result=panel.querySelector('.result');return {ok:Boolean(result),answer:result?.innerText||'Run the selected calculator first to produce a result.'};}
 if(location.hash!=='#/'+task.tool){await new Promise(resolve=>{window.addEventListener('hashchange',resolve,{once:true});location.hash='#/'+task.tool;});}
 if(document.querySelector("#main").inert)return {ok:false,answer:"Check your studio account or trial before continuing. Your calculation is kept here."};
 if(task.type==='open')return {ok:true,answer:'Opened '+(I[lang].names[keys.indexOf(task.tool)]||task.tool)+'.'};
 const form=panel.querySelector('form');if(!form)return {ok:false,answer:'This tool needs its own interactive workspace. Use its visible controls.'};
 for(const [name,value]of Object.entries(task.fields)){
  const field=form.elements.namedItem(name);
  if(!field||field.type==='file'||typeof value==='object')return {ok:false,answer:'This calculator does not accept field: '+name};
 }
 for(const [name,value]of Object.entries(task.fields)){const field=form.elements.namedItem(name);field.value=String(value);field.dispatchEvent(new Event('change',{bubbles:true}));field.dispatchEvent(new Event('input',{bubbles:true}));}
 if(!form.reportValidity())return {ok:false,answer:'Check the highlighted calculator fields before running.'};
 panel.querySelector('.result')?.remove();
 const receipt=await new Promise(resolve=>{
  const observer=new MutationObserver(()=>{const result=panel.querySelector('.result');if(result){observer.disconnect();clearTimeout(timer);resolve({ok:!result.classList.contains('result-error'),answer:result.innerText});}});
  observer.observe(panel,{subtree:true,childList:true,characterData:true});
  const timer=setTimeout(()=>{observer.disconnect();resolve({ok:false,answer:'The calculator has not produced a result yet. Check its visible status.'});},15000);
  form.requestSubmit();
 });
 return receipt;
}
let initialLanguage="en";try{const saved=localStorage.getItem("hb-calculator-language");if(["en","de","yo","pcm"].includes(saved))initialLanguage=saved;}catch{}$("#language").value=initialLanguage;
active=routeIndex();setLang(initialLanguage);mountCompanyFooter();mountProductBot({runLocal:runCalculatorTask});



mountOwnedWorkspaceControls();
window.addEventListener('hb-workspace-suspend',()=>{calculationRequest++;cancelTokenization();cancelJsonWork();disposeSignal.pause?.();for(const form of document.querySelectorAll('form[aria-busy=true]')){form.setAttribute('aria-busy','false');const status=form.querySelector('.processing-status');if(status){status.hidden=true;status.textContent='';}}});
window.addEventListener('hb-workspace-resume',()=>disposeSignal.resume?.());

}
