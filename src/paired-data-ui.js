import{pairedDataMetrics,rSquaredFromSums,populationVariation,weightedAverage}from'./paired-data-model.js';
import{pairedCopy,METRIC_LABELS,SMAPE_NOTES}from'./paired-data-copy.js';
import{formatNumber}from'./format.js';
import'./paired-data.css';
let saved;
const node=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
export function mountPairedData(panel,{tool,language,form,inputs}){
 if(tool!=='ai-model-error-change')return;
 const copy=pairedCopy(language);
 if(!saved)saved={mode:'change',examples:{paired:false,sums:false,summary:false,weighted:false},units:{paired:'',sums:'',summary:'',weighted:''},dataDrafts:{summary:{values:''},weighted:{values:'',weights:''}},values:'',weights:'',observed:'',predicted:'',unit:'',sse:'',sst:'',example:false,forward:Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value]))};
 const state=saved;for(const[k,v]of Object.entries(state.forward))if(inputs[k])inputs[k].value=v;
 let report=null;
 const tabs=node('div'),editor=node('section'),fields=node('div'),actions=node('div'),run=node('button',copy.run),clear=node('button',copy.clear),example=node('button',copy.example),download=node('button',copy.export),status=node('p'),output=node('dl'),scope=node('p',copy.scope),equations=node('p','MAE=Σ|y−ŷ|/n; MSE=Σ(y−ŷ)²/n; RMSE=√MSE; MAPE=100Σ|y−ŷ|/|y|/n; r=Σ[(y−ȳ)(ŷ−ȳ̂)]/√(SST·SSŷ); R²=1−SSE/SST.');
 tabs.className='paired-tabs';tabs.setAttribute('role','group');tabs.setAttribute('aria-label',copy.paired);editor.className='paired-editor';editor.setAttribute('aria-label',copy.paired);fields.className='paired-fields';actions.className='paired-actions';output.className='paired-results';status.id='paired-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');scope.className=equations.className='notice';
 const fieldNodes={};for(const key of['observed','predicted','unit','sse','sst','values','weights']){
  const label=node('label',copy[key]||(key==='sse'?'SSE (Σ(y−ŷ)²)':'SST (Σ(y−ȳ)²)')),input=node(['observed','predicted','values','weights'].includes(key)?'textarea':'input');
  input.name=key;input.value=state[key];input.setAttribute('aria-describedby',status.id);
  if(input.tagName==='TEXTAREA'){input.rows=5;input.maxLength=64000;input.spellcheck=false;}else if(key==='unit'){input.type='text';input.maxLength=24;}else{input.type='number';input.step='any';input.min=key==='sse'?'0':'1e-24';input.max='1e30';}
  label.append(input);fields.append(label);fieldNodes[key]={label,input};
  input.addEventListener('input',()=>{state[key]=input.value;if(['values','weights'].includes(key)&&state.dataDrafts[state.mode])state.dataDrafts[state.mode][key]=input.value;if(key==='unit')state.units[state.mode]=input.value;state.example=false;state.examples[state.mode]=false;invalidate();});
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&(input.tagName==='INPUT'||e.ctrlKey)){e.preventDefault();calculate();}});
 }
 for(const b of[run,clear,example,download])b.type='button';actions.append(run,clear,example,download);editor.append(fields,equations,actions,status,output,scope);panel.insertBefore(tabs,form);panel.append(editor);
 const buttons={};for(const key of['change','paired','sums','summary','weighted']){const b=node('button',copy[key]);b.type='button';b.dataset.pairedMode=key;b.onclick=()=>{state.mode=key;visibility();};buttons[key]=b;tabs.append(b);}
 function invalidate(){report=null;output.replaceChildren();download.disabled=true;status.setAttribute('role','status');status.textContent=copy.waiting;for(const{input}of Object.values(fieldNodes))input.removeAttribute('aria-invalid');}
 const visibleFields={paired:['observed','predicted','unit'],sums:['sse','sst','unit'],summary:['values','unit'],weighted:['values','weights','unit']};
 const currentScope=()=>state.mode==='summary'?copy.summaryScope:state.mode==='weighted'?copy.weightedScope:copy.scope;
 function visibility(){for(const key of['values','weights']){state[key]=state.dataDrafts[state.mode]?.[key]||'';fieldNodes[key].input.value=state[key];}scope.textContent=currentScope();equations.textContent=state.mode==='summary'?'μ=Σx/N; σ=√(Σ(x−μ)²/N); CV(%)=100σ/|μ|':state.mode==='weighted'?'μw=Σ(wx)/Σw':state.mode==='sums'?'R²=1−SSE/SST':'MAE=Σ|y−ŷ|/n; MSE=Σ(y−ŷ)²/n; RMSE=√MSE; MAPE=100Σ|y−ŷ|/|y|/n; r=Σ[(y−ȳ)(ŷ−ȳ̂)]/√(SST·SSŷ); R²=1−SSE/SST.';state.example=state.examples[state.mode]||false;state.unit=state.units[state.mode]||'';fieldNodes.unit.input.value=state.unit;invalidate();form.hidden=state.mode!=='change';editor.hidden=state.mode==='change';panel.querySelector('.result')?.remove();for(const[key,b]of Object.entries(buttons))b.setAttribute('aria-pressed',String(key===state.mode));for(const[key,{label}]of Object.entries(fieldNodes))label.hidden=!(visibleFields[state.mode]||[]).includes(key);}
 function show(){output.replaceChildren();for(const[key,value]of Object.entries(report.metrics)){const row=node('div'),unit=['mae','rmse','populationMean','populationStd','weightedMean'].includes(key)?state.unit:key==='mse'&&state.unit?state.unit+'²':'';row.dataset.metric=key;row.append(node('dt',copy[key+'Label']||METRIC_LABELS[key]),node('dd',value===null?copy.undefined:formatNumber(value,language,6,true)+(unit?' '+unit:'')));output.append(row);}
 if(report.metrics.smape!==undefined)output.append(node('p',SMAPE_NOTES[language]||SMAPE_NOTES.en));
 if(report.count!==undefined)output.append(node('p',(['summary','weighted'].includes(state.mode)?copy.observations:copy.count)+': '+report.count));
 if(report.metrics.mape===null)output.append(node('p',copy.zero));if(report.metrics.rSquared===null||report.metrics.correlation===null)output.append(node('p',copy.constant));
 if(report.metrics.coefficientVariation===null)output.append(node('p',copy.zeroMean));if(report.totalWeight!==undefined)output.append(node('p',copy.totalWeight+': '+formatNumber(report.totalWeight,language,6,true)));
 status.textContent=state.example?copy.exampleData:copy.userData;download.disabled=false;}
 function calculate(){invalidate();try{
  if(state.mode==='paired')report={...pairedDataMetrics(state.observed,state.predicted),mode:'paired'};
  else if(state.mode==='summary')report={...populationVariation(state.values),mode:'summary'};
  else if(state.mode==='weighted')report={...weightedAverage(state.values,state.weights),mode:'weighted'};
  else{for(const key of['sse','sst'])if(state[key].trim()==='')throw Object.assign(Error('paired-data'),{field:key});for(const key of['sse','sst'])if(Number(state[key])===0&&/[1-9]/.test(state[key].split(/e/i)[0]))throw Object.assign(Error('paired-data'),{field:key});const sse=Number(state.sse),sst=Number(state.sst);report={mode:'sums',sse,sst,metrics:{rSquared:rSquaredFromSums(sse,sst)}};}
  show();
 }catch(error){status.setAttribute('role','alert');status.textContent=state.mode==='summary'?copy.invalidSummary:state.mode==='weighted'?copy.invalidWeights:copy.invalid;const input=fieldNodes[error.field]?.input;input?.setAttribute('aria-invalid','true');input?.focus();}}
 run.onclick=calculate;clear.onclick=()=>{for(const key of visibleFields[state.mode]){state[key]='';fieldNodes[key].input.value='';if(state.dataDrafts[state.mode]&&key!=='unit')state.dataDrafts[state.mode][key]='';}state.units[state.mode]='';state.example=false;state.examples[state.mode]=false;invalidate();};example.onclick=()=>{const values=state.mode==='summary'?{values:'10, 20, 30',unit:''}:state.mode==='weighted'?{values:'10, 20, 30',weights:'1, 2, 1',unit:''}:state.mode==='paired'?{observed:'3, -0.5, 2, 7',predicted:'2.5, 0, 2, 8',unit:''}:{sse:'1.5',sst:'29.1875',unit:''};for(const[key,value]of Object.entries(values)){state[key]=value;fieldNodes[key].input.value=value;if(state.dataDrafts[state.mode]&&key!=='unit')state.dataDrafts[state.mode][key]=value;}state.units[state.mode]='';state.example=true;state.examples[state.mode]=true;calculate();};
 download.onclick=()=>{if(!report)return;const data={...report,measurementUnit:state.unit||null,source:state.example?'example':'user-input',scope:currentScope()},url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),link=node('a');link.href=url;link.download='hb-paired-data-report.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 form.addEventListener('input',()=>{for(const[k,v]of Object.entries(inputs))state.forward[k]=v.value;});form.addEventListener('reset',()=>{saved=undefined;},{capture:true});visibility();
}
