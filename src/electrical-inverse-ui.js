import {ELECTRICAL_INVERSE_MODELS as models,ELECTRICAL_INVERSE_ROUTES as routes,calculateElectricalInverse} from './electrical-inverse-models.js';
import {formatNumber} from './format.js';
import './electrical-inverse.css';
const locales=['en','de','yo','pcm'];
const words={
 en:['Calculation mode','Original calculation','Calculate','Clear this model','Load example','Export JSON','Check the highlighted quantities and stated bounds.','Enter known quantities and calculate.','Example inputs','Your inputs','Nonzero input magnitudes: 10⁻¹²–10¹². Signed inputs only where declared. Use each field’s stated sign, integer constraints and tighter limits.','Result outside the supported numeric range.'],
 de:['Berechnungsart','Ursprüngliche Berechnung','Berechnen','Dieses Modell leeren','Beispiel laden','JSON exportieren','Markierte Größen und angegebene Grenzen prüfen.','Bekannte Größen eingeben und berechnen.','Beispieleingaben','Eigene Eingaben','Nichtnullbeträge: 10⁻¹²–10¹². Vorzeichen nur gemäß Feldbeschreibung. Vorzeichen, Ganzzahlvorgaben und engere Grenzen des Felds beachten.','Ergebnis außerhalb des unterstützten Zahlenbereichs.'],
 yo:['Irú ìṣirò','Ìṣirò ìbẹ̀rẹ̀','Ṣírò','Pa àpẹẹrẹ yìí rẹ́','Gbé àpẹẹrẹ wọlé','Gbé JSON jáde','Ṣàyẹ̀wò àwọn iye tí a samisi àti ààlà wọn.','Tẹ iye tí o mọ̀, lẹ́yìn náà ṣe ìṣirò.','Àwọn iye àpẹẹrẹ','Àwọn iye rẹ','Ìwọ̀n tí kì í ṣe odo: 10⁻¹²–10¹². Àmì gẹ́gẹ́ bí àlàyé àyè. Tẹ̀lé àmì, odidi àti ààlà àyè kọ̀ọ̀kan.','Èsì kọjá ààlà nọ́ńbà tí a ṣe àtìlẹ́yìn fún.'],
 pcm:['Choose calculation wey you want','Original calculation','Calculate am','Clear this model','Load example','Export JSON','Check values wey we mark and the limits shown.','Enter quantities wey you know, then calculate.','Example values','Your values','Nonzero magnitude na 10⁻¹²–10¹². Signed input only where we declare am. Follow the sign, whole-count rule and tighter limits for each field.','Result pass the number range wey this model support.']
};
const sessions=new Map(),make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
export function mountElectricalInverses(panel,{language='en',tool,form,inputs}){
 if(!Object.hasOwn(routes,tool))return;const copy=words[language]||words.en,pick=text=>text.split('|')[Math.max(0,locales.indexOf(language))];
 if(!sessions.has(tool))sessions.set(tool,{mode:'forward',forward:null,drafts:{}});const state=sessions.get(tool);
 if(state.forward){for(const[key,value]of Object.entries(state.forward))if(inputs[key])inputs[key].value=value;
  // Scientific fields derive their labels/required state from the restored operation.
  if(tool==='math'&&inputs.op)inputs.op.dispatchEvent(new Event('change',{bubbles:true}));
 }
 const saveForward=()=>{state.forward=Object.fromEntries(new FormData(form));};form.addEventListener('input',saveForward);form.addEventListener('change',saveForward);
 // Reset must clear session data before the main form's existing reset renderer runs.
 form.addEventListener('reset',()=>sessions.delete(tool),{capture:true});
 const control=make('label',copy[0]),mode=make('select'),root=make('section');control.className='electrical-inverse-mode';mode.id='electrical-inverse-mode';control.htmlFor=mode.id;const forward=make('option',copy[1]);forward.value='forward';mode.append(forward);
 for(const id of routes[tool]){const option=make('option',pick(models[id].title));option.value=id;mode.append(option)}mode.value=state.mode;control.append(mode);panel.insertBefore(control,form);root.className='electrical-inverse';root.id='electrical-inverse';root.setAttribute('aria-label',copy[0]);panel.append(root);
 function render(){
  const inverse=state.mode!=='forward';if(inverse)panel.querySelector('.result')?.remove();form.hidden=inverse;root.hidden=!inverse;root.replaceChildren();if(!inverse)return;
  const id=state.mode,model=models[id];state.drafts[id]??={values:{},example:false};const draft=state.drafts[id];let last=null;
  const heading=make('h3',pick(model.title)),equation=make('p',model.equation),editor=make('form'),fields=make('div'),actions=make('div'),status=make('p',copy[7]),readouts=make('dl'),run=make('button',copy[2]),clear=make('button',copy[3]),example=make('button',copy[4]),download=make('button',copy[5]),nodes={};
  editor.noValidate=true;editor.className='electrical-inverse-form';fields.className='electrical-inverse-inputs';actions.className='electrical-inverse-actions';status.className='electrical-inverse-status';status.id='electrical-inverse-status';status.setAttribute('role','status');readouts.className='electrical-inverse-results';equation.className='notice';run.type=clear.type=example.type=download.type='button';download.disabled=true;
  function invalidate(){last=null;download.disabled=true;readouts.replaceChildren();status.textContent=copy[7];for(const input of Object.values(nodes))input.removeAttribute('aria-invalid')}
  for(const field of model.fields){const label=make('label',pick(field.label)),input=make('input');input.type='number';input.name=field.key;input.id='inverse-'+field.key;label.htmlFor=input.id;input.required=true;input.setAttribute('aria-describedby',status.id);input.min=String(field.min);input.max=String(field.max);input.step=field.whole?'1':'any';input.value=draft.values[field.key]??'';input.addEventListener('input',()=>{draft.values[field.key]=input.value;draft.example=false;invalidate()});label.append(input);fields.append(label);nodes[field.key]=input}
  clear.onclick=()=>{draft.values={};draft.example=false;render()};example.onclick=()=>{draft.values=Object.fromEntries(Object.entries(model.example).map(([key,value])=>[key,String(value)]));draft.example=true;render()};
  editor.onsubmit=e=>{e.preventDefault();invalidate();try{
   const quantities={};for(const field of model.fields){const value=nodes[field.key].value;if(value.trim()===''||(Number(value)===0&&/[1-9]/.test(value.split(/e/i)[0])))throw Object.assign(new RangeError('inverse-input'),{field:field.key});quantities[field.key]=Number(value)}
   last=calculateElectricalInverse(id,quantities);status.textContent=draft.example?copy[8]:copy[9];if(model.ratioPair)status.textContent+=' · '+model.ratioPair.map(key=>new Intl.NumberFormat(language,{maximumFractionDigits:0}).format(last.results[key])).join(':');for(const output of model.outputs){const value=last.results[output.key],display=output.kind==='integer'?new Intl.NumberFormat(language).format(BigInt(value)):output.kind==='boolean'?pick(value?output.trueLabel:output.falseLabel):formatNumber(value,language,8,true);readouts.append(make('dt',pick(output.label)),make('dd',display))}download.disabled=false;
  }catch(error){last=null;download.disabled=true;if(nodes[error.field]){nodes[error.field].setAttribute('aria-invalid','true');nodes[error.field].focus({preventScroll:true})}status.textContent=error.message==='inverse-range'?copy[11]:copy[6]}};
  run.onclick=()=>editor.requestSubmit();editor.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();editor.requestSubmit()}});
  download.onclick=()=>{if(!last)return;const data={...last,example:draft.example,scope:pick(model.scope)},url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=make('a');a.href=url;a.download='hb-model-'+id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
  actions.append(run,clear,example,download);editor.append(fields,actions);root.append(heading,equation,editor,status,readouts,make('p',pick(model.scope)),make('p',copy[10]));
 }
 mode.onchange=()=>{panel.querySelector('.result')?.remove();state.mode=mode.value;render()};render();
}
