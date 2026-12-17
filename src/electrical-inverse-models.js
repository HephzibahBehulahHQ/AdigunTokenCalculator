import{DECIBEL_MODELS,DECIBEL_ROUTES}from'./decibel-models.js';
import{COMPONENT_SPECIFICATION_MODELS,COMPONENT_SPECIFICATION_ROUTES}from'./component-specification-models.js';
import {SCALAR_COUNTING_MODELS,SCALAR_COUNTING_ROUTES} from './scalar-counting-models.js';
import {PHYSICAL_ELECTRONICS_MODELS,PHYSICAL_ELECTRONICS_ROUTES} from './physical-electronics-models.js';
import {ELECTRICAL_RATIO_MODELS,ELECTRICAL_RATIO_ROUTES} from './electrical-ratio-models.js';
const label=(en,de,yo,pcm=en)=>[en,de,yo,pcm].join('|');
const field=(key,text,unit,{positive=false,whole=false,max=1e12}={})=>Object.freeze({key,label:text,unit,min:whole?1:positive?1e-12:0,max,whole});
const signedField=(...args)=>Object.freeze({...field(...args),min:-1e12});
const F=Object.freeze({
 netPower:signedField('activePower',label('Signed constant power P (W)','Konstante Leistung P mit Vorzeichen (W)','Agbára P tó dúró pẹ̀lú àmì (W)','Constant power P wey get sign (W)'),'W'),
 netEnergy:signedField('energyJoules',label('Signed net energy E (J)','Nettoenergie E mit Vorzeichen (J)','Agbára E lapapọ pẹ̀lú àmì (J)','Net energy E wey get sign (J)'),'J'),
 netEnergyWh:signedField('energyWattHours',label('Signed net energy E (Wh)','Nettoenergie E mit Vorzeichen (Wh)','Agbára E lapapọ pẹ̀lú àmì (Wh)','Net energy E wey get sign (Wh)'),'Wh'),
 v1:field('primaryVoltage',label('Primary RMS voltage V1 (V)','Primärspannung V1 (V effektiv)','Foliteji RMS àkọ́kọ́ V1 (V)'),'V',{positive:true}),
 v2:field('secondaryVoltage',label('Secondary RMS voltage V2 (V)','Sekundärspannung V2 (V effektiv)','Foliteji RMS ẹ̀ka kejì V2 (V)'),'V',{positive:true}),
 n1:field('primaryTurns',label('Primary turns N1 (whole turns)','Primärwindungen N1 (ganzzahlig)','Yípo àkọ́kọ́ N1 (odidi)'),'turns',{positive:true,whole:true}),
 i1:field('primaryCurrent',label('Primary RMS current I1 (A)','Primärstrom I1 (A effektiv)','Ìṣàn RMS àkọ́kọ́ I1 (A)'),'A'),
 p:field('activePower',label('Active power P (W)','Wirkleistung P (W)','Agbára gidi P (W)'),'W'),
 vl:field('lineVoltage',label('RMS line voltage VL (V)','Effektive Leiterspannung VL (V)','Foliteji RMS láàárín ìlà VL (V)'),'V',{positive:true}),
 pf:field('powerFactor',label('Displacement factor PF (0–1, positive)','Verschiebungsfaktor PF (0–1, positiv)','Ìpín ìyàtọ̀ PF (0–1, ju odo lọ)'),'1',{positive:true,max:1}),
 output:field('outputPower',label('Useful output power (W)','Nutzleistung am Ausgang (W)','Agbára iṣẹ́ tó jáde (W)'),'W'),
 input:field('inputPower',label('Input power (W)','Eingangsleistung (W)','Agbára tó wọlé (W)'),'W'),
 etaPositive:field('efficiency',label('Efficiency η (0–1, positive)','Wirkungsgrad η (0–1, positiv)','Ìṣe tó pé η (0–1, ju odo lọ)'),'1',{positive:true,max:1}),
 eta:field('efficiency',label('Efficiency η (0–1)','Wirkungsgrad η (0–1)','Ìṣe tó pé η (0–1)'),'1',{max:1}),
 seconds:field('durationSeconds',label('Duration t (s)','Dauer t (s)','Àkókò t (s)'),'s'),
 secondsPositive:field('durationSeconds',label('Duration t (s, positive)','Dauer t (s, positiv)','Àkókò t (s, ju odo lọ)'),'s',{positive:true}),
 energyWh:field('energyWattHours',label('Energy / work E (Wh)','Energie / Arbeit E (Wh)','Agbára / iṣẹ́ E (Wh)'),'Wh'),
 powerPositive:field('activePower',label('Constant power P (W, positive)','Konstante Leistung P (W, positiv)','Agbára P tó dúró (W, ju odo lọ)'),'W',{positive:true}),
 energy:field('energyJoules',label('Energy / work E (J)','Energie / Arbeit E (J)','Agbára / iṣẹ́ E (J)'),'J'),
 current:field('currentAmps',label('Constant current I (A)','Konstanter Strom I (A)','Ìṣàn tó dúró I (A)'),'A'),
 chargeCurrent:field('currentAmps',label('Constant charging current I (A)','Konstanter Ladestrom I (A)','Ìṣàn gbigba tó dúró I (A)'),'A',{positive:true}),
 hours:field('durationHours',label('Duration t (h)','Dauer t (h)','Àkókò t (h)'),'h'),
 capacity:field('capacityAh',label('Capacity (Ah)','Kapazität (Ah)','Agbára ìkójọ (Ah)'),'Ah'),
 capacityPositive:field('capacityAh',label('Rated capacity (Ah, positive)','Nennkapazität (Ah, positiv)','Ìkójọ tí a sọ (Ah, ju odo lọ)'),'Ah',{positive:true}),
 flow:field('flowM3S',label('Volumetric flow Q (m³/s)','Volumenstrom Q (m³/s)','Ìṣàn ìwọ̀n Q (m³/s)'),'m³/s'),
 area:field('areaM2',label('Flow cross-sectional area A (m²)','Durchströmte Querschnittsfläche A (m²)','Àyè apá ìṣàn A (m²)'),'m²',{positive:true}),
 speed:field('speedMS',label('Mean speed magnitude v (m/s)','Mittlerer Geschwindigkeitsbetrag v (m/s)','Ìwọ̀n ìyára àárín v (m/s)'),'m/s'),
 apparent:field('apparentPower',label('Apparent power S (VA)','Scheinleistung S (VA)','Agbára tí ó hàn S (VA)'),'VA')
});
const out=(key,text,unit)=>Object.freeze({key,label:text,unit});
const output={
 turns:out('secondaryTurns',label('Ideal secondary turns N2 (unrounded)','Ideale Sekundärwindungen N2 (ungerundet)','Yípo kejì N2 fún àpẹẹrẹ (láì yí odidi)'),'turns'),
 ratio:out('voltageRatio',label('Voltage ratio V1/V2','Spannungsverhältnis V1/V2','Ìpín foliteji V1/V2'),'1'),
 i2:out('secondaryCurrent',label('Ideal secondary RMS current I2 (A)','Idealer Sekundärstrom I2 (A effektiv)','Ìṣàn RMS kejì I2 (A)'),'A'),
 s:out('apparentPower',label('Apparent power S (VA)','Scheinleistung S (VA)','Agbára tí ó hàn S (VA)'),'VA'),
 line:out('lineCurrent',label('RMS line current IL (A)','Effektiver Leiterstrom IL (A)','Ìṣàn RMS ìlà IL (A)'),'A'),
 q:out('reactivePower',label('Reactive power magnitude Q (var)','Blindleistungsbetrag Q (var)','Ìwọ̀n agbára reactive Q (var)'),'var'),
 input:out('inputPower',label('Input power (W)','Eingangsleistung (W)','Agbára tó wọlé (W)'),'W'),
 output:out('outputPower',label('Useful output power (W)','Nutzleistung (W)','Agbára iṣẹ́ tó jáde (W)'),'W'),
 loss:out('lossPower',label('Conversion loss (W)','Umwandlungsverlust (W)','Agbára tó sọnù (W)'),'W'),
 energy:out('energyJoules',label('Energy / work (J)','Energie / Arbeit (J)','Agbára / iṣẹ́ (J)'),'J'),
 kwh:out('energyKWh',label('Energy (kWh)','Energie (kWh)','Agbára (kWh)'),'kWh'),
 duration:out('durationHours',label('Duration t (h)','Dauer t (h)','Àkókò t (h)'),'h'),
 durationSeconds:out('durationSeconds',label('Duration t (s)','Dauer t (s)','Àkókò t (s)'),'s'),
 power:out('powerWatts',label('Mean power (W)','Mittlere Leistung (W)','Agbára àárín (W)'),'W'),
 ah:out('capacityAh',label('Charge capacity (Ah)','Ladungsmenge (Ah)','Ìkójọ ìṣàn (Ah)'),'Ah'),
 coulombs:out('chargeCoulombs',label('Charge Q (C)','Ladung Q (C)','Ìkójọ iná Q (C)'),'C'),
 rate:out('cRate',label('C-rate (h⁻¹; 1 means 1C)','C-Rate (h⁻¹; 1 bedeutet 1C)','C-rate (h⁻¹; 1 túmọ̀ sí 1C)'),'h⁻¹'),
 hours:out('durationHours',label('Ideal charging duration (h)','Ideale Ladedauer (h)','Àkókò gbigba fún àpẹẹrẹ (h)'),'h'),
 speed:out('speedMS',label('Mean speed magnitude (m/s)','Mittlerer Geschwindigkeitsbetrag (m/s)','Ìwọ̀n ìyára àárín (m/s)'),'m/s'),
 flow:out('flowM3S',label('Volumetric flow (m³/s)','Volumenstrom (m³/s)','Ìṣàn ìwọ̀n (m³/s)'),'m³/s')
};
const scope={
 energyDuration:label('Duration from signed net energy in Wh and nonzero constant power in W. Energy and power signs must give a nonnegative duration. Zero energy gives zero time. 1 Wh = 3600 J.','Dauer aus vorzeichenbehafteter Nettoenergie in Wh und konstanter Leistung ungleich null in W. Die Vorzeichen müssen eine nichtnegative Dauer ergeben. Nullenergie ergibt Nulldauer. 1 Wh = 3600 J.','Àkókò láti net energy Wh pẹ̀lú àmì àti constant power W tí kì í ṣe òdo. Àmì energy àti power gbọdọ̀ fúnni ní àkókò tí kò jẹ́ òdì. Energy odo fúnni ní àkókò odo. 1 Wh = 3600 J.'),
 transformer:label('Ideal transformer RMS magnitudes. No winding/core design, magnetising current, losses or equipment approval. Computed turns are unrounded; fractional turns are an ideal ratio, not a build instruction.','Ideale Transformator-Effektivwerte. Keine Wicklungs-/Kernauslegung, Magnetisierung, Verluste oder Gerätefreigabe. Berechnete Windungen sind ungerundet; Bruchteile sind ein ideales Verhältnis, keine Bauanleitung.','Àpẹẹrẹ transformer fún ìwọ̀n RMS. Kò ṣe àgbékalẹ̀ yípo/core tàbí ìṣàn magnetising, adánù tàbí ìfọwọ́sí ohun èlò. Yípo tí kì í ṣe odidi jẹ́ ìpín àpẹẹrẹ, kì í ṣe ìlànà kíkọ́.'),
 phase:label('Balanced sinusoidal three-phase magnitudes with positive displacement factor. Line-to-line RMS voltage, not phase voltage. No unbalanced or harmonic model.','Symmetrische sinusförmige Drehstrombeträge mit positivem Verschiebungsfaktor. Effektive Leiter-Leiter-Spannung, keine Strangspannung. Kein Unsymmetrie-/Oberschwingungsmodell.','Ìwọ̀n ẹ̀ka mẹ́ta sinusoidal tó dọ́gba pẹ̀lú PF rere. Foliteji RMS láàárín ìlà, kì í ṣe ti ẹ̀ka kan. Kò ṣe àpẹẹrẹ harmonics tàbí àìdọ́gba.'),
 efficiency:label('Steady power magnitudes; η is a fraction, not a percentage. Loss = input − output. No automatic motor selection or rating approval.','Stationäre Leistungsbeträge; η ist ein Anteil, kein Prozentwert. Verlust = Eingang − Ausgang. Keine automatische Motorauswahl oder Auslegungsfreigabe.','Ìwọ̀n agbára tó dúró; η jẹ́ ìpín, kì í ṣe percent. Adánù = ìwọlé − ìjáde. Kò yan mọ́tò tàbí fọwọ́ sí rating.'),
 energy:label('Signed net energy and power over the supplied interval use the passive sign convention: negative values indicate delivery. Time is nonnegative; division requires positive elapsed time. SI seconds and joules; 1 Wh = 3600 J.','Vorzeichenbehaftete Nettoenergie und Leistung über das angegebene Intervall verwenden die passive Vorzeichenkonvention: negative Werte bedeuten Abgabe. Zeit ist nichtnegativ; Division erfordert eine positive Zeitspanne. SI-Sekunden und Joule; 1 Wh = 3600 J.','Net energy àti power pẹ̀lú àmì lórí àkókò tí a tẹ lo àmì passive: iye òdì túmọ̀ sí agbára tó ń jáde. Àkókò kò jẹ́ òdì; iye àkókò tí a fi ń pín gbọdọ̀ ju odo lọ. Lo seconds àti joules; 1 Wh = 3600 J.'),
 charge:label('Ideal constant-current charge accounting. C-rate uses rated Ah and has units h⁻¹; it is not coulombs. Charging time excludes CC/CV taper, chemistry, losses and cutoffs.','Ideale Ladungsbilanz bei konstantem Strom. C-Rate verwendet Nenn-Ah und hat die Einheit h⁻¹, nicht Coulomb. Ladezeit ohne CC/CV-Abregelung, Chemie, Verluste und Abschaltung.','Ìṣirò ìkójọ ìṣàn tó dúró. C-rate lo Ah tí a sọ, ẹyọ rẹ̀ jẹ́ h⁻¹, kì í ṣe coulombs. Àkókò gbigba kò ka CC/CV taper, chemistry, adánù tàbí cutoff.'),
 flow:label('Mean flow magnitude through a supplied cross-sectional area. No circular-pipe assumption, pressure loss, pump sizing or flow-regime prediction.','Mittlerer Strömungsbetrag durch eine angegebene Querschnittsfläche. Keine Rundrohrannahme, Druckverluste, Pumpenauslegung oder Strömungsprognose.','Ìwọ̀n ìṣàn àárín láti àyè apá tí o tẹ. Kò nílò paipu yíká; kò ṣírò pressure loss, yíyan pump tàbí irú ìṣàn.'),
 reactive:label('Sinusoidal apparent/active power magnitudes with 0 ≤ P ≤ S. This reactive magnitude does not represent harmonic distortion power or leading/lagging sign.','Sinusförmige Schein-/Wirkleistungsbeträge mit 0 ≤ P ≤ S. Der Blindleistungsbetrag beschreibt weder Verzerrungsleistung noch induktives/kapazitives Vorzeichen.','Ìwọ̀n apparent/active power sinusoidal pẹ̀lú 0 ≤ P ≤ S. Ìwọ̀n reactive yìí kì í ṣe harmonic distortion tàbí àmì leading/lagging.')
};
const scopePCM={
 energyDuration:'Duration from signed net energy in Wh and constant power in W wey no be zero. Their signs must give time wey no negative. Zero energy give zero time; 1 Wh = 3600 J.',
 transformer:'Na ideal transformer RMS magnitudes. E no design winding/core, model magnetising current or losses, or approve equipment. Turns no round; fractional turns na ideal ratio, no be building instruction.',
 phase:'Na balanced sinusoidal three-phase magnitudes with positive PF. Use RMS voltage between lines, no be phase voltage. E no model imbalance or harmonics.',
 efficiency:'Na steady power magnitudes; η na fraction, no be percent. Loss = input minus output. E no choose motor or approve equipment rating.',
 energy:'Signed net energy and power use passive sign rule: negative value mean delivery. Time no fit negative; when you divide by time, time must pass zero. Units na seconds and joules; 1 Wh = 3600 J.',
 charge:'Na ideal constant-current charge accounting. C-rate use rated Ah and unit h⁻¹, no be coulombs. Charge time no include CC/CV taper, chemistry, losses or cutoffs.',
 flow:'Na mean flow magnitude through the area wey you enter. E no assume round pipe or predict pressure loss, pump size or flow regime.',
 reactive:'Na sinusoidal S and P magnitudes with 0 ≤ P ≤ S. This reactive magnitude no represent harmonic distortion power or leading/lagging sign.'
};
for(const key of Object.keys(scope))scope[key]=scope[key].split('|').slice(0,3).concat(scopePCM[key]).join('|');
const model=(title,fields,outputs,equation,group,example,calculate)=>Object.freeze({title,fields:Object.freeze(fields),outputs:Object.freeze(outputs),equation,scope:scope[group],example:Object.freeze(example),calculate});
export const ELECTRICAL_INVERSE_MODELS=Object.freeze({
 ...ELECTRICAL_RATIO_MODELS,
 ...PHYSICAL_ELECTRONICS_MODELS,
 ...SCALAR_COUNTING_MODELS,
 ...COMPONENT_SPECIFICATION_MODELS,
 ...DECIBEL_MODELS,
 'transformer-secondary-turns':model(label('Find secondary turns','Sekundärwindungen bestimmen','Wá yípo ẹ̀ka kejì'),[F.v1,F.v2,F.n1],[output.turns,output.ratio],'N2 = N1 × V2 / V1','transformer',{primaryVoltage:230,secondaryVoltage:24,primaryTurns:1000},v=>({secondaryTurns:v.primaryTurns*v.secondaryVoltage/v.primaryVoltage,voltageRatio:v.primaryVoltage/v.secondaryVoltage})),
 'transformer-secondary-current':model(label('Find secondary current','Sekundärstrom bestimmen','Wá ìṣàn ẹ̀ka kejì'),[F.v1,F.v2,F.i1],[output.i2,output.s],'I2 = I1 × V1 / V2; S = V1 I1','transformer',{primaryVoltage:230,secondaryVoltage:23,primaryCurrent:2},v=>({secondaryCurrent:v.primaryCurrent*v.primaryVoltage/v.secondaryVoltage,apparentPower:v.primaryVoltage*v.primaryCurrent})),
 'three-phase-line-current':model(label('Find line current','Leiterstrom bestimmen','Wá ìṣàn ìlà'),[F.p,F.vl,F.pf],[output.line,output.s,output.q],'IL = P / (√3 VL PF)','phase',{activePower:10000,lineVoltage:400,powerFactor:.8},v=>{const s=v.activePower/v.powerFactor;return {lineCurrent:s/(Math.sqrt(3)*v.lineVoltage),apparentPower:s,reactivePower:s*Math.sqrt((1-v.powerFactor)*(1+v.powerFactor))}}),
 'motor-input-power':model(label('Find input power','Eingangsleistung bestimmen','Wá agbára ìwọlé'),[F.output,F.etaPositive],[output.input,output.loss],'Pin = Pout / η','efficiency',{outputPower:800,efficiency:.8},v=>({inputPower:v.outputPower/v.efficiency,lossPower:v.outputPower*(1-v.efficiency)/v.efficiency})),
 'motor-output-power':model(label('Find output power','Ausgangsleistung bestimmen','Wá agbára ìjáde'),[F.input,F.eta],[output.output,output.loss],'Pout = Pin η','efficiency',{inputPower:1000,efficiency:.8},v=>({outputPower:v.inputPower*v.efficiency,lossPower:v.inputPower*(1-v.efficiency)})),
 'electrical-work':model(label('Net energy from power and seconds','Nettoenergie aus Leistung und Sekunden','Agbára lapapọ láti power àti seconds','Net energy from power and seconds'),[F.netPower,F.seconds],[Object.freeze({...output.energy,signed:true}),Object.freeze({...output.kwh,signed:true})],'E = P t; E(kWh) = E(J) / 3600000','energy',{activePower:100,durationSeconds:60},v=>{const energy=v.activePower*v.durationSeconds;return {energyJoules:energy===0?0:energy,energyKWh:energy===0?0:energy/3600000}}),
 'electrical-duration':model(label('Duration from net energy and constant power','Dauer aus Nettoenergie und konstanter Leistung','Àkókò láti net energy àti constant power','Duration from net energy and constant power'),[F.netEnergyWh,F.netPower],[output.duration,output.durationSeconds],'t(h) = E(Wh) / P(W); t(s) = 3600 t(h)','energyDuration',{energyWattHours:200,activePower:100},v=>{if(v.activePower===0)throw Object.assign(new RangeError('inverse-input'),{field:'activePower'});const hours=v.energyWattHours/v.activePower;if(hours<0)throw Object.assign(new RangeError('inverse-input'),{field:'energyWattHours'});return {durationHours:hours===0?0:hours,durationSeconds:hours===0?0:3600*hours}}),
 'electrical-power':model(label('Net power from joules and seconds','Nettoleistung aus Joule und Sekunden','Net power láti joules àti seconds','Net power from joules and seconds'),[F.netEnergy,F.secondsPositive],[Object.freeze({...output.power,signed:true})],'P = E / t','energy',{energyJoules:6000,durationSeconds:60},v=>{const power=v.energyJoules/v.durationSeconds;return {powerWatts:power===0?0:power}}),
 'battery-capacity':model(label('Charge capacity from current','Ladungsmenge aus Strom','Ìkójọ láti ìṣàn'),[F.current,F.hours],[output.ah,output.coulombs],'Ah = I t(h); Q(C) = Ah × 3600','charge',{currentAmps:2,durationHours:3},v=>({capacityAh:v.currentAmps*v.durationHours,chargeCoulombs:v.currentAmps*v.durationHours*3600})),
 'battery-c-rate':model(label('Rated-capacity C-rate','C-Rate aus Nennkapazität','C-rate láti ìkójọ tí a sọ'),[F.current,F.capacityPositive],[output.rate],'C-rate = I(A) / capacity(Ah)','charge',{currentAmps:5,capacityAh:100},v=>({cRate:v.currentAmps/v.capacityAh})),
 'battery-charge-time':model(label('Ideal constant-current charge time','Ideale Konstantstrom-Ladezeit','Àkókò gbigba pẹ̀lú ìṣàn tó dúró'),[F.capacity,F.chargeCurrent],[output.hours],'t(h) = capacity(Ah) / I(A)','charge',{capacityAh:100,currentAmps:5},v=>({durationHours:v.capacityAh/v.currentAmps})),
 'fluid-velocity':model(label('Speed from flow and area','Geschwindigkeit aus Volumenstrom und Fläche','Ìyára láti ìṣàn àti àyè'),[F.flow,F.area],[output.speed],'v = Q / A','flow',{flowM3S:.02,areaM2:.01},v=>({speedMS:v.flowM3S/v.areaM2})),
 'flow-rate':model(label('Flow from speed and area','Volumenstrom aus Geschwindigkeit und Fläche','Ìṣàn láti ìyára àti àyè'),[F.speed,F.area],[output.flow],'Q = v A','flow',{speedMS:2,areaM2:.01},v=>({flowM3S:v.speedMS*v.areaM2})),
 'reactive-power':model(label('Reactive magnitude from S and P','Blindleistungsbetrag aus S und P','Ìwọ̀n reactive láti S àti P'),[F.apparent,F.p],[output.q],'|Q| = √(S² − P²)','reactive',{apparentPower:1000,activePower:800},v=>{if(v.activePower>v.apparentPower)throw Object.assign(new RangeError('inverse-input'),{field:'activePower'});return {reactivePower:Math.sqrt(v.apparentPower-v.activePower)*Math.sqrt(v.apparentPower+v.activePower)}})
});
const originalRoutes=Object.freeze({
 ...ELECTRICAL_RATIO_ROUTES,
 'transformer-turns':['transformer-secondary-turns','transformer-secondary-current'],
 'fundamentals-three-phase-power':['three-phase-line-current'],
 'fundamentals-mechanical-efficiency':['motor-input-power','motor-output-power'],
 'fundamentals-energy-cost':['electrical-work','electrical-power','electrical-duration'],
 'engineering-plus-electric-charge':['battery-capacity'],
 'engineering-plus-current-runtime':['battery-c-rate','battery-charge-time'],
 'hydraulics-pipe-flow':['fluid-velocity','flow-rate'],
 'ac-power-triangle':['reactive-power']
});
const routeGroups=[originalRoutes,PHYSICAL_ELECTRONICS_ROUTES,SCALAR_COUNTING_ROUTES,COMPONENT_SPECIFICATION_ROUTES,DECIBEL_ROUTES];
export const ELECTRICAL_INVERSE_ROUTES=Object.freeze(Object.fromEntries([...new Set(routeGroups.flatMap(group=>Object.keys(group)))].map(key=>[key,Object.freeze(routeGroups.flatMap(group=>group[key]||[]))])));
export function calculateElectricalInverse(id,values){
 if(!Object.hasOwn(ELECTRICAL_INVERSE_MODELS,id))throw new RangeError('inverse-model');const model=ELECTRICAL_INVERSE_MODELS[id],clean={};
 for(const field of model.fields){const value=values?.[field.key];if(typeof value!=='number'||!Number.isFinite(value)||value<field.min||value>field.max||(value!==0&&Math.abs(value)<1e-12)||(field.whole&&!Number.isSafeInteger(value)))throw Object.assign(new RangeError('inverse-input'),{field:field.key});clean[field.key]=value}
 const results=model.calculate(clean);for(const field of model.outputs){const value=results[field.key];if(field.kind==='integer'){if(typeof value!=='bigint'||value<0n)throw new RangeError('inverse-range');results[field.key]=value.toString();}else if(field.kind==='boolean'){if(typeof value!=='boolean')throw new RangeError('inverse-range');}else if(!Number.isFinite(value)||(!field.signed&&value<0))throw new RangeError('inverse-range');}return {model:id,inputs:clean,inputUnits:Object.fromEntries(model.fields.map(f=>[f.key,f.unit])),results,resultUnits:Object.fromEntries(model.outputs.map(f=>[f.key,f.unit])),equation:model.equation};
}
