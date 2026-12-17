import {DC_PAIRS,DC_UNITS,solveDCCircuit} from './dc-circuit-model.js';
import {solveSignedDCCircuit} from './signed-dc-circuit-model.js';
import {SIGNED_DC_COPY} from './signed-dc-copy.js';
import {formatNumber} from './format.js';
import './dc-circuit.css';
const words={
 en:{quick:'Quick calculation',solver:'DC circuit solver',known:'Known quantities',calculate:'Calculate circuit',clear:'Clear circuit',example:'Load example',export:'Export JSON',input:'Known input',solved:'Solved',undetermined:'Not determined',scope:'Ideal steady-state passive DC magnitudes. No AC or transient model. Work stays in this tab unless you export it.',bounds:'Use 0 or a finite magnitude from 10⁻¹² to 10¹² in the stated SI unit.',positive:'This pair requires a positive value for',range:'Result outside the supported numeric range.',open:'No finite resistance: open-circuit limit.',zero:'Resistance is undetermined at 0 V and 0 A.',waiting:'Enter two known quantities, then calculate.',exampleData:'Example: 24 V, 4 A, 6 Ω, 96 W.',userData:'Calculated from your known inputs.',V:'Voltage V (V)',I:'Current I (A)',R:'Resistance R (Ω)',P:'Power P (W)'},
 de:{quick:'Schnellberechnung',solver:'Gleichstrom-Löser',known:'Bekannte Größen',calculate:'Schaltung berechnen',clear:'Schaltung leeren',example:'Beispiel laden',export:'JSON exportieren',input:'Bekannte Eingabe',solved:'Berechnet',undetermined:'Nicht bestimmt',scope:'Ideale stationäre passive Gleichstrombeträge. Kein Wechselstrom- oder Transientenmodell. Werte bleiben bis zum Export in diesem Tab.',bounds:'0 oder einen endlichen Betrag von 10⁻¹² bis 10¹² in der angegebenen SI-Einheit verwenden.',positive:'Dieses Größenpaar benötigt einen positiven Wert für',range:'Ergebnis außerhalb des unterstützten Zahlenbereichs.',open:'Kein endlicher Widerstand: Leerlaufgrenzfall.',zero:'Widerstand bei 0 V und 0 A nicht bestimmt.',waiting:'Zwei bekannte Größen eingeben, dann berechnen.',exampleData:'Beispiel: 24 V, 4 A, 6 Ω, 96 W.',userData:'Aus den bekannten Eingaben berechnet.',V:'Spannung V (V)',I:'Strom I (A)',R:'Widerstand R (Ω)',P:'Leistung P (W)'},
 yo:{quick:'Ìṣirò kíákíá',solver:'Olùṣirò iyíká DC',known:'Àwọn iye tí a mọ̀',calculate:'Ṣírò iyíká',clear:'Pa iye iyíká rẹ́',example:'Gbé àpẹẹrẹ wọlé',export:'Gbé JSON jáde',input:'Iye tí a mọ̀',solved:'Iye tí a ṣírò',undetermined:'Kò tíì ṣeé pinnu',scope:'Àpẹẹrẹ DC tó dúró fún iye rere tàbí òdo. Kì í ṣe àpẹẹrẹ AC tàbí transient. Iṣẹ́ wà ní tab yìí títí o fi gbé e jáde.',bounds:'Lo 0 tàbí iye tó péye láti 10⁻¹² sí 10¹² nínú ẹyọ SI tí a fi hàn.',positive:'Àpapọ̀ yìí nílò iye tó ju òdo lọ fún',range:'Èsì kọjá ààlà nọ́ńbà tí a ṣe àtìlẹ́yìn fún.',open:'Kò sí resistance tó ní òpin: ààlà iyíká tí ó ṣí.',zero:'A kò lè pinnu resistance ní 0 V àti 0 A.',waiting:'Tẹ iye méjì tí a mọ̀, lẹ́yìn náà ṣe ìṣirò.',exampleData:'Àpẹẹrẹ: 24 V, 4 A, 6 Ω, 96 W.',userData:'A ṣírò láti àwọn iye tí o tẹ.',V:'Foliteji V (V)',I:'Ìṣàn I (A)',R:'Resistance R (Ω)',P:'Agbára P (W)'},
 pcm:{quick:'Quick calculation',solver:'DC circuit solver',known:'Quantities wey you know',calculate:'Calculate circuit',clear:'Clear circuit',example:'Load example',export:'Export JSON',input:'Known input',solved:'Calculated',undetermined:'No fit determine am',scope:'Na ideal steady passive DC magnitudes. No be AC or transient model. Work remain for this tab unless you export am.',bounds:'Use 0 or finite value from 10⁻¹² to 10¹² for the SI unit shown.',positive:'This pair need positive value for',range:'Result pass the number range wey this model support.',open:'No finite resistance: na open-circuit limit.',zero:'0 V and 0 A no determine resistance.',waiting:'Enter two quantities wey you know, then calculate.',exampleData:'Example: 24 V, 4 A, 6 Ω, 96 W.',userData:'Calculated from the known inputs wey you enter.',V:'Voltage V (V)',I:'Current I (A)',R:'Resistance R (Ω)',P:'Power P (W)'}
};
const routes={
 'fundamentals-ohm-current':{pair:'VR',fields:{V:'ohm_current_V',R:'ohm_current_R'}},
 'fundamentals-ohm-voltage':{pair:'IR',fields:{I:'ohm_voltage_I',R:'ohm_voltage_R'}},
 'fundamentals-ohm-resistance':{pair:'VI',fields:{V:'ohm_resistance_V',I:'ohm_resistance_I'}}
};
const equations={VI:'P = VI; R = V/I (I > 0)',VR:'I = V/R; P = V²/R; R > 0',IR:'V = IR; P = I²R',VP:'I = P/V; R = V²/P (P > 0); V > 0',IP:'V = P/I; R = P/I²; I > 0',RP:'I = √(P/R); V = √(PR); R > 0'};
const sessions=new Map(),empty=()=>({V:'',I:'',R:'',P:''});
const make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const signedEquations={VI:'P = VI; R = V/I (I ≠ 0)',VR:'I = V/R; P = VI; R ≠ 0',IR:'V = IR; P = VI',VP:'I = P/V; R = V/I (I ≠ 0); V ≠ 0',IP:'V = P/I; R = V/I; I ≠ 0'};
export function mountDCCircuit(panel,{language='en',tool,form,inputs}){
 if(!Object.hasOwn(routes,tool))return;
 const route=routes[tool],copy={...(words[language]||words.en),...(SIGNED_DC_COPY[language]||SIGNED_DC_COPY.en)};
 if(!sessions.has(tool)){
  const drafts=empty();
  for(const [symbol,name]of Object.entries(route.fields))drafts[symbol]=inputs[name].value;
  sessions.set(tool,{advanced:false,pair:route.pair,drafts,result:null,example:false,quickChanged:true});
 }
 const state=sessions.get(tool);
 state.reference??='magnitude';
 state.signed??={pair:route.pair,drafts:empty(),result:null,example:false};
 const isSigned=()=>state.reference==='signed';
 const current=()=>isSigned()?state.signed:state;
 let syncing=false;
 const tabs=make('div'),quick=make('button',copy.quick),advanced=make('button',copy.solver),root=make('section');
 const controls=make('div'),referenceLabel=make('label',copy.reference),reference=make('select'),pairLabel=make('label',copy.known),pair=make('select');
 const fields=make('div'),equation=make('p'),readouts=make('dl'),status=make('p'),actions=make('div');
 const run=make('button',copy.calculate),clear=make('button',copy.clear),example=make('button',copy.example),download=make('button',copy.export),scope=make('p'),bounds=make('p');
 tabs.className='dc-tabs';tabs.setAttribute('role','group');tabs.setAttribute('aria-label',copy.solver);
 for(const button of[quick,advanced,run,clear,example,download])button.type='button';
 tabs.append(quick,advanced);panel.insertBefore(tabs,form);
 root.className='dc-circuit';root.setAttribute('aria-label',copy.solver);root.id='dc-circuit';
 reference.name='dcReferenceMode';reference.id='dc-reference-mode';referenceLabel.htmlFor=reference.id;
 for(const[value,title]of[['magnitude',copy.magnitude],['signed',copy.signed]]){const option=make('option',title);option.value=value;reference.append(option);}
 referenceLabel.append(reference);
 pair.name='dcKnownPair';pair.id='dc-known-pair';pairLabel.htmlFor=pair.id;
 for(const value of DC_PAIRS){const option=make('option',[...value].join(', '));option.value=value;pair.append(option);}
 pairLabel.append(pair);controls.className='dc-model-controls';controls.append(referenceLabel,pairLabel);
 fields.className='dc-inputs';equation.className='notice dc-equation';scope.className=bounds.className='notice';
 scope.id='dc-model-scope';bounds.id='dc-model-bounds';status.className='dc-status';status.id='dc-status';
 status.setAttribute('role','status');status.setAttribute('aria-live','polite');readouts.className='dc-readouts';actions.className='dc-actions';
 actions.append(run,clear,example,download);root.append(controls,fields,equation,actions,status,readouts,bounds,scope);panel.append(root);
 const fmt=value=>formatNumber(value,language,8,true);
 const quantityLabel=symbol=>isSigned()&&symbol==='R'?copy.signedR:copy[symbol];
 function syncQuick(){
  // Signed drafts must never enter the passive magnitude form.
  if(isSigned())return;
  syncing=true;
  for(const[symbol,name]of Object.entries(route.fields)){
   const value=state.result?state.result[symbol]:state.drafts[symbol],next=value==null?'':String(value);
   if(inputs[name].value!==next){inputs[name].value=next;inputs[name].dispatchEvent(new Event('input',{bubbles:true}));}
  }
  syncing=false;
 }
 function visibility(){root.hidden=!state.advanced;form.hidden=state.advanced;quick.setAttribute('aria-pressed',String(!state.advanced));advanced.setAttribute('aria-pressed',String(state.advanced));panel.querySelector('.result')?.remove();}
 function clearResult(){
  current().result=null;download.disabled=true;readouts.replaceChildren();status.setAttribute('role','status');status.textContent=copy.waiting;
  for(const input of fields.querySelectorAll('input'))input.removeAttribute('aria-invalid');
  panel.querySelector('.result')?.remove();
 }
 function showResult(){
  const active=current();readouts.replaceChildren();download.disabled=!active.result;status.setAttribute('role','status');
  if(!active.result){status.textContent=copy.waiting;return;}
  status.textContent=active.example?(isSigned()?copy.signedExample:copy.exampleData):copy.userData;
  for(const symbol of['V','I','R','P']){
   const group=make('div'),value=active.result[symbol];group.dataset.dcResult=symbol;
   group.append(make('dt',quantityLabel(symbol)),make('dd',value===null?(active.result.resistanceReason==='open'?copy.open:copy.zero):fmt(value)),make('small',value===null?copy.undetermined:active.pair.includes(symbol)?copy.input:copy.solved));readouts.append(group);
  }
 }
 function renderFields(){
  const active=current();reference.value=state.reference;
  for(const option of pair.options)option.disabled=isSigned()&&option.value==='RP';
  pair.value=active.pair;fields.replaceChildren();equation.textContent=(isSigned()?signedEquations:equations)[active.pair];
  scope.textContent=isSigned()?copy.signedScope:copy.scope;bounds.textContent=isSigned()?copy.signedBounds:copy.bounds;
  for(const symbol of active.pair){
   const label=make('label',quantityLabel(symbol)),input=make('input');
   input.type='number';input.name='dc'+symbol;input.dataset.quantity=symbol;input.min=isSigned()?'-1000000000000':'0';input.max='1000000000000';input.step='any';input.required=true;input.value=active.drafts[symbol];
   input.setAttribute('aria-describedby','dc-model-bounds dc-model-scope dc-status');
   input.oninput=()=>{active.drafts[symbol]=input.value;active.example=false;clearResult();};
   input.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();calculate();}};
   label.append(input);fields.append(label);
  }
 }
 function calculate(){
  clearResult();const active=current();
  try{
   const data={};
   for(const input of fields.querySelectorAll('input')){
    if(!input.checkValidity()||input.value.trim()===''){const error=Error('bounds');error.field=input.dataset.quantity;throw error;}
    data[input.dataset.quantity]=Number(input.value);
   }
   active.result=(isSigned()?solveSignedDCCircuit:solveDCCircuit)(active.pair,data);
   for(const symbol of['V','I','R','P'])active.drafts[symbol]=active.result[symbol]===null?'':String(active.result[symbol]);
   if(!isSigned())state.quickChanged=false;
   syncQuick();showResult();
  }catch(error){
   status.setAttribute('role','alert');
   status.textContent=error.message==='positive'?copy.positive+' '+error.field:error.message==='nonzero'?copy.nonzero+' '+error.field:error.message==='orientation'?copy.orientation:error.message==='range'?copy.range:isSigned()?copy.signedBounds:copy.bounds;
   const input=fields.querySelector('[data-quantity="'+error.field+'"]');
   if(input){input.setAttribute('aria-invalid','true');input.focus();}
  }
 }
 quick.onclick=()=>{state.reference='magnitude';state.advanced=false;syncQuick();renderFields();visibility();showResult();};
 advanced.onclick=()=>{
  if(state.quickChanged){state.drafts=empty();for(const[symbol,name]of Object.entries(route.fields))state.drafts[symbol]=inputs[name].value;state.pair=route.pair;state.result=null;state.example=false;state.quickChanged=false;}
  state.advanced=true;renderFields();visibility();showResult();
 };
 reference.onchange=()=>{state.reference=reference.value;renderFields();showResult();};
 pair.onchange=()=>{current().pair=pair.value;clearResult();renderFields();};
 run.onclick=calculate;
 example.onclick=()=>{const active=current();active.drafts=isSigned()?{V:'-24',I:'-4',R:'6',P:'96'}:{V:'24',I:'4',R:'6',P:'96'};active.example=true;renderFields();calculate();};
 clear.onclick=()=>{const active=current();active.drafts=empty();active.result=null;active.pair=route.pair;active.example=false;if(!isSigned())state.quickChanged=false;syncQuick();renderFields();clearResult();};
 download.onclick=()=>{
  const active=current();if(!active.result)return;
  const data={model:isSigned()?'signed-dc-algebraic':'ideal-passive-steady-dc',units:DC_UNITS,source:active.example?'example':'user-input',...active.result,...(isSigned()?{scope:copy.signedScope}:{})};
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),link=make('a');link.href=url;link.download='hb-dc-circuit.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 form.addEventListener('input',()=>{if(syncing||state.advanced)return;state.drafts=empty();for(const[symbol,name]of Object.entries(route.fields))state.drafts[symbol]=inputs[name].value;state.result=null;state.pair=route.pair;state.example=false;state.quickChanged=true;});
 form.addEventListener('reset',()=>sessions.delete(tool),{capture:true});
 syncQuick();renderFields();visibility();showResult();
}
