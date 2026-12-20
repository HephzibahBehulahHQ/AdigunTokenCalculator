import {parseLoadV2Profile} from './loadProfileStorage.js';

const labels={
 en:['Cloud load profiles','Project name','Saved projects','New copy','Refresh','Save','Open','Delete',
 'Only devices, settings and schedules are sent when you save. Billing details stay here.',
 'Replace current devices and settings? Unsaved edits and billing inputs will be cleared.',
 'Delete this cloud project?','Saved','Deleted','Opened','Refresh and reopen the latest revision before saving.',
 'Could not complete the request. Check the connection and sign-in, then refresh.','Working…','Enter a project name.','Ready','You have 25 cloud projects. Delete an unused project before creating another.'],
 de:['Lastprofile in der Cloud','Projektname','Gespeicherte Projekte','Neue Kopie','Aktualisieren','Speichern','Öffnen','Löschen',
 'Beim Speichern werden nur Geräte, Einstellungen und Zeitpläne übertragen. Rechnungsdaten bleiben hier.',
 'Geräte und Einstellungen ersetzen? Ungespeicherte Änderungen und Rechnungsdaten gehen verloren.',
 'Cloud-Projekt löschen?','Gespeichert','Gelöscht','Geöffnet','Vor dem Speichern aktualisieren und die neueste Version öffnen.',
 'Verbindung und Anmeldung prüfen und dann aktualisieren.','Bitte warten…','Projektnamen eingeben.','Bereit','25 Cloud-Projekte erreicht. Lösche zuerst ein ungenutztes Projekt.'],
 yo:['Àwọn ètò ẹrù lórí àwọsánmà','Orúkọ iṣẹ́','Àwọn iṣẹ́ tí a fi pamọ́','Ẹ̀dà tuntun','Ṣe àtúnṣe àtòjọ','Fi pamọ́','Ṣí','Pa rẹ́',
 'Àwọn ẹ̀rọ, ètò àti àkókò nìkan ni a fi ránṣẹ́ nígbà tí o bá fi pamọ́. Àlàyé owó dúró níbí.',
 'Rọ́pò àwọn ẹ̀rọ àti ètò? Àwọn àtúnṣe tí o kò fi pamọ́ àti àlàyé owó yóò parẹ́.',
 'Pa iṣẹ́ yìí rẹ́ lórí àwọsánmà?','A ti fi pamọ́','A ti pa á rẹ́','A ti ṣí i','Tún àtòjọ ṣe kí o sì ṣí ẹ̀dà tuntun kí o tó fi pamọ́.',
 'Ṣàyẹ̀wò ìsopọ̀ àti ìwọlé kí o sì tún àtòjọ ṣe.','Dúró díẹ̀…','Tẹ orúkọ iṣẹ́ síbí.','Ó ti ṣetán','O ti ní iṣẹ́ 25. Pa èyí tí o kò lò rẹ́ kí o tó dá tuntun.'],
 pcm:['Cloud load profiles','Project name','Projects wey you save','New copy','Refresh','Save','Open','Delete',
 'Only devices, settings and schedules go cloud when you save. Bill details stay here.',
 'Replace devices and settings? Changes wey you never save and bill details go clear.',
 'Delete this cloud project?','E don save','E don delete','E don open','Refresh and open the latest copy before you save.',
 'Check connection and sign-in, then refresh.','Wait small…','Enter project name.','Ready','You don reach 25 cloud projects. Delete one wey you no use first.']
};

export function mountCloudLoads({bridge,root,target,lang,node,read,restore,help}){
  if(!bridge?.loadProject)return ()=>{};
  const t=labels[lang]||labels.en;
  const panel=node('details'),actions=node('div',undefined,'load-actions');
  const name=node('input'),list=node('select'),status=node('p','','load-help');
  name.maxLength=240;name.autocomplete='off';
  status.setAttribute('role','status');
  panel.append(node('summary',t[0]),node('p',t[8],'load-help'));
  for(const [index,input] of [[1,name],[2,list]]){
    const label=node('label',t[index]);label.append(input);panel.append(label);
    input.style.cssText='display:block;width:100%;max-width:100%;min-width:0';
  }
  const buttons=t.slice(4,8).map(title=>{
    const button=node('button',title);button.type='button';actions.append(button);return button;
  });
  const [refresh,save,open,remove]=buttons;
  panel.append(actions,status);target.append(panel);
  let rows=[],opened=null,turn=0,busy=false;
  function paint(){
    name.disabled=list.disabled=refresh.disabled=busy;
    open.disabled=remove.disabled=busy||!list.value;
    save.disabled=busy||Boolean(list.value&&list.value!==opened?.id);
  }
  function options(id=''){
    const option=node('option',t[3]);option.value='';list.replaceChildren(option);
    for(const row of rows){
      const o=node('option',row.name+' · '+row.id.slice(0,8));o.value=row.id;list.append(o);
    }
    list.value=id;paint();
  }
  function watch(access){
    panel.hidden=!access.allowed||!access.cloudLoads;
    help.hidden=!panel.hidden;
    if(panel.hidden){turn++;busy=false;name.value='';opened=null;rows=[];options();status.textContent='';panel.open=false;}
  }
  options();
  const off=bridge.subscribe(watch);
  list.onchange=paint;
  async function run(action){
    if(busy||panel.hidden)return;
    const token=++turn;
    const valid=()=>token===turn&&root.isConnected&&!panel.hidden;
    busy=true;paint();status.textContent=t[16];
    try{
      const selected=rows.find(row=>row.id===list.value);
      if(action===refresh){
        const result=await bridge.loadProject('project-list');
        if(!valid())return;
        rows=result.projects;options(selected?.id);status.textContent=t[18];
      }else if(action===save){
        const title=name.value.trim();
        if(!title){status.textContent=t[17];return;}
        const data=read();
        if(!data){status.textContent='';return;}
        if(selected&&opened?.id!==selected.id)throw Error('conflict');
        const id=selected?.id||crypto.randomUUID();
        const result=await bridge.loadProject('project-save',{id,expectedRevision:selected?opened.revision:null,
          document:{id,name:title,schemaVersion:1,kind:'electrical-load',data}});
        if(!valid())return;
        opened={id,revision:result.project.revision,name:title};
        rows=[opened,...rows.filter(row=>row.id!==id)];options(id);status.textContent=t[11];
      }else if(action===open&&selected){
        const {project}=await bridge.loadProject('project-read',{id:selected.id});
        if(!valid())return;
        const saved=parseLoadV2Profile(JSON.stringify(project.document.data));
        if(!window.confirm(t[9])||!valid()){status.textContent='';return;}
        restore(saved);bridge.dirty();name.value=project.name;
        opened={id:project.id,revision:project.revision,name:project.name};status.textContent=t[13];
      }else if(action===remove&&selected){
        if(!window.confirm(t[10])||!valid()){status.textContent='';return;}
        await bridge.loadProject('project-delete',{id:selected.id,expectedRevision:selected.revision});
        if(!valid())return;
        if(opened?.id===selected.id)opened=null;
        rows=rows.filter(row=>row.id!==selected.id);options();status.textContent=t[12];
      }
    }catch(error){if(valid())status.textContent=t[error.message==='conflict'?14:error.message==='limit'?19:15];}
    finally{if(valid()){busy=false;paint();}}
  }
  for(const b of buttons)b.onclick=()=>void run(b);
  panel.ontoggle=()=>{if(panel.open)void run(refresh);};
  return ()=>{turn++;off?.();};
}
