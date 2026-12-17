import{NOTATION_COPY}from'./number-notation.js';
import{UNIT_EXPANSION_LABELS,UNIT_GROUP_NOTES}from'./unit-expansion.js';
import {I} from './i18n.js';
import './feature-i18n.js';
import {UNIT_CHOICES,UNIT_GROUPS,convertUnit} from './unit-definitions.js';
import {formatNumber} from './format.js';
export const UNIT_COPY={
 en:{value:'Quantity',notice:'Scalar unit conversion, not validation of a physical measurement. hp means mechanical horsepower; PS means metric horsepower. Hz/rpm describe rotation, not AC generator pole count.',groups:{length:'Length',mass:'Mass',volume:'Volume (US)',area:'Area',speed:'Speed',digital:'Digital storage',power:'Power',pressure:'Pressure',flow:'Volume flow',force:'Force',torque:'Torque',energy:'Energy',rotationalFrequency:'Rotational frequency'}},
 de:{value:'Größe',notice:'Skalare Einheitenumrechnung, keine Prüfung einer physikalischen Messung. hp bezeichnet mechanische, PS metrische Pferdestärke. Hz/rpm beschreiben Rotation, keine Generatorpolzahl.',groups:{length:'Länge',mass:'Masse',volume:'Volumen (US)',area:'Fläche',speed:'Geschwindigkeit',digital:'Digitalspeicher',power:'Leistung',pressure:'Druck',flow:'Volumenstrom',force:'Kraft',torque:'Drehmoment',energy:'Energie',rotationalFrequency:'Rotationsfrequenz'}},
 yo:{value:'Iye',notice:'Ìyípadà ẹyọ nọ́ńbà; kì í ṣe ìjẹ́rìí ìwọ̀n ohun gidi. hp jẹ́ horsepower mechanical; PS jẹ́ horsepower metric. Hz/rpm jẹ́ ìyípo, kì í ṣe iye pole generator AC.',groups:{length:'Gígùn',mass:'Ìwọ̀n',volume:'Ìwọ̀n omi (US)',area:'Agbègbè',speed:'Iyára',digital:'Ìpamọ́ digital',power:'Agbára fún àkókò',pressure:'Ìfúnpá',flow:'Ìṣàn ìwọ̀n omi',force:'Ipá',torque:'Ipá yíyí',energy:'Agbára',rotationalFrequency:'Igbohunsafẹfẹ ìyípo'}},
 pcm:{value:'Quantity',notice:'Na scalar unit conversion; e no verify real measurement. hp mean mechanical horsepower; PS mean metric horsepower. Hz/rpm na rotation, no be AC generator pole count.',groups:{length:'Length',mass:'Mass',volume:'Volume (US)',area:'Area',speed:'Speed',digital:'Digital storage',power:'Power',pressure:'Pressure',flow:'Volume flow',force:'Force',torque:'Torque',energy:'Energy',rotationalFrequency:'Rotational frequency'}}
};
const unitLocales=['en','de','yo','pcm'];
for(const[locale,copy]of Object.entries(UNIT_COPY)){const i=unitLocales.indexOf(locale);for(const[group,label]of Object.entries(UNIT_EXPANSION_LABELS))copy.groups[group]=label.split('|')[i];copy.notice=['Scalar unit conversion; symbols are case-sensitive. This does not validate a physical measurement.','Skalare Einheitenumrechnung; Groß-/Kleinschreibung beachten. Keine Prüfung einer physikalischen Messung.','Scalar unit conversion; symbols ní case-sensitive. Kì í ṣe ìjẹ́rìí physical measurement.','Scalar unit conversion; symbols get case sensitivity. E no validate physical measurement.'][i];}
for(const [locale,copy]of Object.entries(UNIT_COPY))for(const group of UNIT_GROUPS)I[locale].options['group:'+group]=copy.groups[group];
for(const[locale,copy]of Object.entries(NOTATION_COPY)){I[locale].fields.outputNotation=copy.field;I[locale].fields.significantDigits=copy.digits;for(const mode of['standard','scientific','engineering'])I[locale].options['outputNotation:'+mode]=copy[mode];}
let saved;
export function mountUnitControls(form,inputs,locale='en'){
 const copy=UNIT_COPY[locale]||UNIT_COPY.en;
 if(!saved)saved={group:'length',from:'m',to:'m',value:inputs.value.value,outputNotation:'standard',significantDigits:'6'};
 const state=saved,formula=document.createElement('p'),notice=document.createElement('p');
 formula.className=notice.className='notice';formula.classList.add('unit-equation');notice.textContent=copy.notice;form.append(formula,notice);
 function capture(){state.group=inputs.group.value;state.from=inputs.from.value;state.to=inputs.to.value;state.value=inputs.value.value;state.outputNotation=inputs.outputNotation?.value||'standard';state.significantDigits=inputs.significantDigits?inputs.significantDigits.value:'6';}
 function explain(){notice.textContent=copy.notice+' '+(inputs.outputNotation?.value!=='standard'?NOTATION_COPY[locale].note+' ':'')+(UNIT_GROUP_NOTES[inputs.group.value]?.split('|')[unitLocales.indexOf(locale)]||'');inputs.value.closest('.field').querySelector('.field-label').textContent=copy.value+': '+copy.groups[inputs.group.value]+' ('+inputs.from.value+')';formula.textContent='1 '+inputs.from.value+' = '+formatNumber(convertUnit(1,inputs.from.value,inputs.to.value,inputs.group.value),locale,8,true)+' '+inputs.to.value;}
 function refresh(restore=false){const choices=UNIT_CHOICES[inputs.group.value];for(const key of ['from','to']){inputs[key].replaceChildren();for(const unit of choices){const option=document.createElement('option');option.value=option.textContent=unit;inputs[key].append(option)}if(restore&&choices.includes(state[key]))inputs[key].value=state[key];}explain();capture();form.closest('#panel')?.querySelector('.result')?.remove();}
 inputs.group.value=state.group;inputs.value.value=state.value;
 function notation(){if(!inputs.outputNotation||!inputs.significantDigits)return;const formatted=inputs.outputNotation.value!=='standard';inputs.significantDigits.closest('.field').hidden=!formatted;inputs.significantDigits.disabled=!formatted;inputs.significantDigits.min='1';inputs.significantDigits.max='15';inputs.significantDigits.step='1';explain();capture();form.closest('#panel')?.querySelector('.result')?.remove();}
 if(inputs.outputNotation)inputs.outputNotation.value=state.outputNotation||'standard';if(inputs.significantDigits)inputs.significantDigits.value=state.significantDigits??'6';refresh(true);notation();
 inputs.outputNotation?.addEventListener('change',notation);inputs.significantDigits?.addEventListener('input',()=>{capture();form.closest('#panel')?.querySelector('.result')?.remove();});
 inputs.group.addEventListener('change',()=>refresh());
 for(const key of ['from','to'])inputs[key].addEventListener('change',()=>{explain();capture();form.closest('#panel')?.querySelector('.result')?.remove();});
 inputs.value.addEventListener('input',capture);
 form.addEventListener('reset',()=>{saved=undefined;},{capture:true});
}
