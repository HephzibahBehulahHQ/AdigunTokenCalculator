const normal=value=>String(value||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'');
export function calculatorTask(text,tools){
 const query=String(text||'').trim();
 if(/^(?:read|show|explain) (?:this|the|current) result\.?$/i.test(query))return {type:'read-result'};
 const open=/^(?:open|launch|öffne|show)\s+(.+)$/i.exec(query);
 if(open){const tool=tools.find(t=>normal(t.key)===normal(open[1])||t.names.some(n=>normal(n)===normal(open[1])));return tool?{type:'open',tool:tool.key}:{type:'error',message:'Choose an existing calculator from the tool directory.'};}
 const math=/^(?:calculate\s+)?(-?\d+(?:\.\d+)?)\s*([+*/-])\s*(-?\d+(?:\.\d+)?)$/.exec(query);
 if(math)return {type:'calculate',tool:'math',fields:{a:math[1],b:math[3],op:{'+':'add','-':'subtract','*':'multiply','/':'divide'}[math[2]]}};
 const temp=/^convert\s+(-?\d+(?:\.\d+)?)\s*°?([cf])\s+to\s+°?([cf])$/i.exec(query);
 if(temp&&temp[2].toLowerCase()!==temp[3].toLowerCase())return {type:'calculate',tool:'temp',fields:{value:temp[1],direction:temp[2].toLowerCase()}};
 const token=/^(?:count tokens|tokenize)\s+([\s\S]+)$/i.exec(query);if(token)return {type:'calculate',tool:'token',fields:{text:token[1]}};
 const stats=/^(?:statistics|stats)\s+([\s\S]+)$/i.exec(query);if(stats)return {type:'calculate',tool:'stats',fields:{numbers:stats[1]}};
 const json=/^format json\s+([\s\S]+)$/i.exec(query);if(json)return {type:'calculate',tool:'json',fields:{text:json[1],mode:'pretty'}};
 const structured=/^calculate\s+([a-z0-9-]+)\s+(\{[\s\S]+\})$/i.exec(query);
 if(structured){try{const fields=JSON.parse(structured[2]);if(!tools.some(t=>t.key===structured[1])||!fields||Array.isArray(fields)||typeof fields!=='object')throw Error();return {type:'calculate',tool:structured[1],fields};}catch{return {type:'error',message:'Use a real calculator key and a JSON object containing its field values.'};}}
 if(/^(?:calculate|tokenize|count tokens|statistics|stats|format json)\b/i.test(query))return {type:'error',message:'Choose a calculator or use a supported local calculation command.'};
 return null;
}
