import {I} from './i18n.js';
import './feature-i18n.js';
import {TEMPERATURE_MODELS,TEMPERATURE_DIRECTIONS} from './temperature-model.js';
import {formatNumber} from './format.js';
import {clearFormError} from './form-errors.js';
export const TEMPERATURE_COPY={
 en:{value:'Temperature',minimum:'Minimum input',description:'Convert Celsius, Fahrenheit and Kelvin with explicit equations and absolute-zero limits.',options:{c:'Celsius to Fahrenheit',f:'Fahrenheit to Celsius',k:'Kelvin to Celsius',ck:'Celsius to Kelvin',kf:'Kelvin to Fahrenheit',fk:'Fahrenheit to Kelvin'}},
 de:{value:'Temperatur',minimum:'Minimaler Eingabewert',description:'Celsius, Fahrenheit und Kelvin mit klaren Gleichungen und Grenzen am absoluten Nullpunkt umrechnen.',options:{c:'Celsius zu Fahrenheit',f:'Fahrenheit zu Celsius',k:'Kelvin zu Celsius',ck:'Celsius zu Kelvin',kf:'Kelvin zu Fahrenheit',fk:'Fahrenheit zu Kelvin'}},
 yo:{value:'Ìwọ̀n ooru',minimum:'Iye ìwọlé tó kéré jù',description:'Yí Celsius, Fahrenheit àti Kelvin padà pẹ̀lú ìdọ́gba tó hàn àti ààlà òdo pípé.',options:{c:'Celsius sí Fahrenheit',f:'Fahrenheit sí Celsius',k:'Kelvin sí Celsius',ck:'Celsius sí Kelvin',kf:'Kelvin sí Fahrenheit',fk:'Fahrenheit sí Kelvin'}},
 pcm:{value:'Temperature',minimum:'Smallest input',description:'Convert Celsius, Fahrenheit and Kelvin with clear equations and absolute-zero limits.',options:{c:'Celsius to Fahrenheit',f:'Fahrenheit to Celsius',k:'Kelvin to Celsius',ck:'Celsius to Kelvin',kf:'Kelvin to Fahrenheit',fk:'Fahrenheit to Kelvin'}}
};
for(const[locale,copy]of Object.entries(TEMPERATURE_COPY)){I[locale].descriptions[3]=copy.description;for(const direction of TEMPERATURE_DIRECTIONS)I[locale].options['direction:'+direction]=copy.options[direction];}
let saved;
export function mountTemperatureControls(form,inputs,locale='en'){
 const copy=TEMPERATURE_COPY[locale]||TEMPERATURE_COPY.en,equation=document.createElement('p'),bounds=document.createElement('p');equation.className=bounds.className='notice';equation.classList.add('temperature-equation');bounds.id='temperature-bounds';inputs.value.setAttribute('aria-describedby',bounds.id);form.append(equation,bounds);
 if(!saved)saved={direction:inputs.direction.value,value:inputs.value.value};
 inputs.direction.value=saved.direction;inputs.value.value=saved.value;
 function capture(){saved={direction:inputs.direction.value,value:inputs.value.value};}
 function clear(){clearFormError(form);form.closest('#panel')?.querySelector('.result')?.remove();}
 function refresh(){const model=TEMPERATURE_MODELS[inputs.direction.value];if(!model)return;inputs.value.closest('.field').querySelector('.field-label').textContent=copy.value+' ('+model.from+')';equation.textContent=model.equation;bounds.textContent=copy.minimum+': '+formatNumber(model.min,locale,2)+' '+model.from+'.';clear();}
 inputs.direction.addEventListener('change',()=>{capture();refresh();});inputs.value.addEventListener('input',()=>{capture();clear();});form.addEventListener('reset',()=>{saved=undefined;},{capture:true});refresh();
}
