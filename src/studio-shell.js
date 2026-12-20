import './studio-shell.css';
import {hydrostaticPressure} from './hydraulics.js';
import {hydraulicsExpansion} from './hydraulicsExpansion.js';
import {mountCinematicLanding} from './cinematic-landing.js';
export function mountStudioShell(){
mountCinematicLanding();
const landing=document.getElementById('calculator-landing'),bar=document.getElementById('studio-commandbar'),main=document.getElementById('main');
let lastStudioRoute=location.hash&&!['#landing','#main'].includes(location.hash)?location.hash:'#studio';
function route(){const studio=!!location.hash&&!['#landing','#main'].includes(location.hash);if(studio){for(const video of landing.querySelectorAll('video'))video.pause();lastStudioRoute=location.hash;}for(const link of document.querySelectorAll('.open-studio'))link.setAttribute('href',lastStudioRoute);document.body.classList.toggle('calculator-studio',studio);landing.hidden=studio;bar.hidden=!studio;main.hidden=!studio;document.querySelector('.open-studio').textContent=studio?'All tools →':'Open Studio →';}
addEventListener('hashchange',route);route();
const shellCopy={en:['Every question.','A clearer answer.','Open Studio →','← Landing','CALCULATOR STUDIO','Search tools','LOCAL ENGINE'],de:['Jede Frage.','Eine klarere Antwort.','Studio öffnen →','← Startseite','RECHNER-STUDIO','Werkzeuge suchen','LOKALE BERECHNUNG'],yo:['Gbogbo ìbéèrè.','Ìdáhùn tó ṣe kedere.','Ṣí Studio →','← Ojú ìbẹ̀rẹ̀','STUDIO ÌṢIRÒ','Wá irinṣẹ́','ÌṢIRÒ LÓRÍ Ẹ̀RỌ'],pcm:['Every question.','Answer wey clear.','Open Studio →','← Home','CALCULATOR STUDIO','Search tools','LOCAL ENGINE']};
function localize(){const copy=shellCopy[document.getElementById('language').value]||shellCopy.en;const title=document.getElementById(document.body.classList.contains('token-cinema-ready')?'explore-title':'landing-title');{title.replaceChildren(document.createTextNode(copy[0]),document.createElement('br'));const emphasis=document.createElement('em');emphasis.textContent=copy[1];title.append(emphasis);}document.querySelector('header .open-studio').textContent=copy[2];bar.querySelector('a').textContent=copy[3];bar.querySelector('strong').textContent=copy[4];bar.querySelector('a[href="#/"]').textContent=copy[5];bar.querySelector('span').textContent=copy[6];localizeFilms(document.getElementById('language').value);}
document.getElementById('language').addEventListener('change',localize);addEventListener('hashchange',localize);localize();
const productFooter=document.querySelector('body > footer');if(productFooter)new ResizeObserver(()=>document.body.style.setProperty('--calculator-footer-height',productFooter.getBoundingClientRect().height+'px')).observe(productFooter);

for(const [element,property]of [[document.querySelector('body>header'),'--calculator-header-height'],[bar,'--calculator-command-height']]){
 if(element)new ResizeObserver(()=>{const value=element.getBoundingClientRect().height+'px';if(document.body.style.getPropertyValue(property)!==value)document.body.style.setProperty(property,value);}).observe(element);
}

function localizeFilms(locale){const copies={"en":{"heading":"From a question to a result.","intro":"Measure your text, or explore how water pressure changes with depth. Then try the same tools in Studio.","tokenTitle":"Measure a prompt before you use it.","tokenBody":"Choose an encoding, count the tokens, and copy the IDs.","pressureTitle":"Double the depth. Compare the pressure.","pressureBody":"Compare water at ten and twenty metres with the hydrostatic calculator.","download":"Download video ↓","poster":"Download image ↓","try":"Try the tools →"},"de":{"heading":"Von der Frage zum Ergebnis.","intro":"Miss deinen Text oder entdecke, wie sich der Wasserdruck mit der Tiefe ändert. Probiere die Werkzeuge anschließend im Studio aus.","tokenTitle":"Miss deinen Prompt, bevor du ihn nutzt.","tokenBody":"Wähle eine Kodierung, zähle die Tokens und kopiere ihre IDs.","pressureTitle":"Doppelte Tiefe. Druck vergleichen.","pressureBody":"Vergleiche den Wasserdruck in zehn und zwanzig Metern Tiefe.","download":"Video herunterladen ↓","poster":"Bild herunterladen ↓","try":"Werkzeuge ausprobieren →"},"yo":{"heading":"Láti ìbéèrè sí èsì.","intro":"Ṣe ìwọn ọ̀rọ̀ rẹ tàbí wo bí títẹ̀ omi ṣe ń yí pẹ̀lú ìjìnlẹ̀. Lẹ́yìn náà, gbìyànjú àwọn irinṣẹ́ náà ní Studio.","tokenTitle":"Ṣe ìwọn ọ̀rọ̀ rẹ kí o tó lò ó.","tokenBody":"Yan encoding, ka àwọn tókínì, kí o sì da àwọn ID kọ.","pressureTitle":"Ìjìnlẹ̀ méjì. Fi títẹ̀ wé ara wọn.","pressureBody":"Fi títẹ̀ omi ní ìjìnlẹ̀ mítà mẹ́wàá àti ogún wé ara wọn.","download":"Gba fídíò ↓","poster":"Gba àwòrán ↓","try":"Gbìyànjú àwọn irinṣẹ́ →"},"pcm":{"heading":"From question reach result.","intro":"Measure your text or see how water pressure change with depth. Then try the same tools for Studio.","tokenTitle":"Measure your prompt before you use am.","tokenBody":"Choose encoding, count the tokens and copy their IDs.","pressureTitle":"Double the depth. Compare the pressure.","pressureBody":"Compare water pressure for ten and twenty metres depth.","download":"Download video ↓","poster":"Download image ↓","try":"Try the tools →"}};const text=copies[locale]||copies.en;for(const node of document.querySelectorAll('[data-film-text]'))node.textContent=text[node.dataset.filmText];for(const video of document.querySelectorAll('[data-film-video]'))video.setAttribute('aria-label',text[video.dataset.filmVideo]);}

for(const video of landing.querySelectorAll("video"))video.addEventListener("play",()=>{for(const other of landing.querySelectorAll("video"))if(other!==video)other.pause();});

// Free landing calculation uses the native SI engine and approved tool labels.
const nativePressure=hydraulicsExpansion['hydraulics-static-pressure'];
const depth=document.getElementById('landing-depth');
const landingViews={home:document.getElementById('landing-home'),film:landing.querySelector('.landing-films')};
function showLandingFilm(active){landingViews.home.hidden=active;landingViews.film.hidden=!active;landing.classList.toggle('landing-media-mode',active);if(!active)for(const video of landingViews.film.querySelectorAll('video'))video.pause();}
document.getElementById('landing-film-open').addEventListener('click',()=>showLandingFilm(true));
document.getElementById('landing-film-back').addEventListener('click',()=>showLandingFilm(false));
function updateLanding(){
 const locale=document.getElementById('language').value,index=['en','de','yo','pcm'].indexOf(locale),pick=value=>value.split('|')[Math.max(0,index)];
 document.getElementById('landing-preview-title').textContent=pick(nativePressure.title);
 document.getElementById('landing-depth-label').textContent=pick(nativePressure.fields[1].label);
 document.getElementById('landing-depth-value').textContent=depth.value+' m';
 const pressure=hydrostaticPressure({densityKgM3:1000,depthM:Number(depth.value)});
 document.getElementById('landing-pressure').textContent=pick(nativePressure.outputs[0])+': '+new Intl.NumberFormat(locale==='pcm'?'en-NG':locale,{maximumFractionDigits:1}).format(pressure);
 document.getElementById('landing-assumptions').textContent=pick('Water at rest · ρ = 1000 kg/m³ · g = 9.80665 m/s². Gauge pressure above the surface pressure.|Ruhendes Wasser · ρ = 1000 kg/m³ · g = 9,80665 m/s². Überdruck gegenüber der Oberfläche.|Omi dúró · ρ = 1000 kg/m³ · g = 9.80665 m/s². Títẹ̀ ju ti ojú omi lọ.|Water dey rest · ρ = 1000 kg/m³ · g = 9.80665 m/s². Pressure above surface pressure.');
 document.getElementById('landing-film-open').textContent=pick('Watch the native tools|Native Werkzeuge ansehen|Wo àwọn irinṣẹ́ gidi|Watch the real tools');
 document.getElementById('landing-film-back').textContent=(shellCopy[locale]||shellCopy.en)[3];
}
depth.addEventListener('input',updateLanding);document.getElementById('language').addEventListener('change',updateLanding);updateLanding();

let nativeSearchRequested=false;
function focusNativeSearch(){if(!nativeSearchRequested||location.hash!=='#/')return;nativeSearchRequested=false;document.getElementById('search')?.focus({preventScroll:true});}
bar.querySelector('a[href="#/"]').addEventListener('click',()=>{nativeSearchRequested=true;requestAnimationFrame(focusNativeSearch);});
addEventListener('hashchange',()=>{if(nativeSearchRequested)requestAnimationFrame(focusNativeSearch);});

addEventListener('calculator-language',()=>{localize();updateLanding();});

}
