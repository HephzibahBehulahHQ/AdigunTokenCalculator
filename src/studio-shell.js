import './studio-shell.css';
const landing=document.getElementById('calculator-landing'),bar=document.getElementById('studio-commandbar'),main=document.getElementById('main');
let lastStudioRoute=location.hash&&!['#landing','#main'].includes(location.hash)?location.hash:'#studio';
function route(){const studio=!!location.hash&&!['#landing','#main'].includes(location.hash);if(studio)lastStudioRoute=location.hash;for(const link of document.querySelectorAll('.open-studio'))link.setAttribute('href',lastStudioRoute);document.body.classList.toggle('calculator-studio',studio);landing.hidden=studio;bar.hidden=!studio;main.hidden=!studio;document.querySelector('.open-studio').textContent=studio?'All tools →':'Open Studio →';}
addEventListener('hashchange',route);route();
const shellCopy={en:['Every question.','A clearer answer.','Open Studio →','← Landing','CALCULATOR STUDIO','All tools','LOCAL ENGINE'],de:['Jede Frage.','Eine klarere Antwort.','Studio öffnen →','← Startseite','RECHNER-STUDIO','Alle Werkzeuge','LOKALE BERECHNUNG'],yo:['Gbogbo ìbéèrè.','Ìdáhùn tó ṣe kedere.','Ṣí Studio →','← Ojú ìbẹ̀rẹ̀','STUDIO ÌṢIRÒ','Gbogbo irinṣẹ́','ÌṢIRÒ LÓRÍ Ẹ̀RỌ'],pcm:['Every question.','Answer wey clear.','Open Studio →','← Home','CALCULATOR STUDIO','All tools','LOCAL ENGINE']};
function localize(){const copy=shellCopy[document.getElementById('language').value]||shellCopy.en;const title=document.getElementById('landing-title');title.replaceChildren(document.createTextNode(copy[0]),document.createElement('br'));const emphasis=document.createElement('em');emphasis.textContent=copy[1];title.append(emphasis);document.querySelector('header .open-studio').textContent=copy[2];bar.querySelector('a').textContent=copy[3];bar.querySelector('strong').textContent=copy[4];bar.querySelector('a[href="#/"]').textContent=copy[5];bar.querySelector('span').textContent=copy[6];}
document.getElementById('language').addEventListener('change',localize);addEventListener('hashchange',localize);localize();
const productFooter=document.querySelector('body > footer');if(productFooter)new ResizeObserver(()=>document.body.style.setProperty('--calculator-footer-height',productFooter.getBoundingClientRect().height+'px')).observe(productFooter);

for(const [element,property]of [[document.querySelector('body>header'),'--calculator-header-height'],[bar,'--calculator-command-height']]){
 if(element)new ResizeObserver(()=>{const value=element.getBoundingClientRect().height+'px';if(document.body.style.getPropertyValue(property)!==value)document.body.style.setProperty(property,value);}).observe(element);
}
