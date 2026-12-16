const copy={en:['Period (s) · edit to solve frequency','Enter a finite period from 10⁻¹² to 10¹² seconds.'],de:['Periodendauer (s) · bearbeiten, um Frequenz zu berechnen','Eine endliche Periodendauer von 10⁻¹² bis 10¹² Sekunden eingeben.'],yo:['Àkókò ìyípo (s) · ṣàtúnṣe láti rí igbohunsafẹfẹ','Tẹ àkókò ìyípo tó péye láti 10⁻¹² sí 10¹² ìṣẹ́jú-àáyá.'],pcm:['Period (s) · edit am to calculate frequency','Enter finite period from 10⁻¹² to 10¹² seconds.']};
export function reciprocalPeriod(value){if(value==null||String(value).trim()==='')throw Error('period');const n=Number(value);if(!Number.isFinite(n)||n<1e-12||n>1e12)throw Error('period');return 1/n;}
export function mountFrequencyPeriod(form,frequency,locale='en'){
 const t=copy[locale]||copy.en,label=document.createElement('label'),name=document.createElement('span'),period=document.createElement('input');label.className='field';name.className='field-label';name.textContent=t[0];period.type='number';period.name='inversePeriodSeconds';period.min='1e-12';period.max='1e12';period.step='any';period.setAttribute('aria-label',t[0]);label.append(name,period);frequency.closest('.field').after(label);
 const clear=()=>form.closest('#panel')?.querySelector('.result')?.remove();
 const sync=()=>{period.setCustomValidity('');try{period.value=String(reciprocalPeriod(frequency.value));}catch{period.value=''}clear();};
 frequency.addEventListener('input',sync);
 period.addEventListener('input',()=>{clear();try{frequency.value=String(reciprocalPeriod(period.value));period.setCustomValidity('');}catch{frequency.value='';period.setCustomValidity(t[1]);}frequency.dispatchEvent(new Event('change',{bubbles:true}));});
 sync();
}
