// Scalar factors use SI base units, explicit US/Imperial volume and named IT BTU convention.
export const UNIT_EXPANSION=Object.freeze({
 length:{'µm':1e-6,nm:1e-9,yd:.9144},
 mass:{mg:1e-6,'µg':1e-9,t:1000},
 volume:{'m³':1000,'cm³':.001,'ft³':28.316846592,'in³':.016387064,'Imperial gal':4.54609},
 area:{'mm²':1e-6,'cm²':1e-4,'in²':.00064516,'yd²':.83612736},
 speed:{'ft/s':1.09728,kn:1.852},
 digital:{TB:8e12,PB:8e15,EB:8e18,TiB:8*2**40,PiB:8*2**50,EiB:8*2**60,ZiB:8*2**70,YiB:8*2**80},
 power:{mW:1e-3,'µW':1e-6,nW:1e-9,GW:1e9,'BTU_IT/h':1055.05585262/3600},
 pressure:{MPa:1e6,hPa:100,'mmHg (conventional)':133.322387415,Torr:101325/760,atm:101325,'kgf/cm²':98066.5},
 force:{kgf:9.80665,dyn:1e-5},
 energy:{mJ:1e-3,'µJ':1e-6,MJ:1e6,GJ:1e9,eV:1.602176634e-19,cal_th:4.184,kcal_th:4184},
 rotationalFrequency:{kHz:1e3,MHz:1e6,GHz:1e9},
 time:{s:1,ms:1e-3,'µs':1e-6,ns:1e-9,min:60,h:3600,d:86400,wk:604800},
 acceleration:{'m/s²':1,'ft/s²':.3048,g0:9.80665},
 voltage:{V:1,mV:1e-3,'µV':1e-6,nV:1e-9,kV:1e3,MV:1e6},
 current:{A:1,mA:1e-3,'µA':1e-6,nA:1e-9,pA:1e-12,kA:1e3},
 resistance:{'Ω':1,'µΩ':1e-6,'mΩ':1e-3,'kΩ':1e3,'MΩ':1e6,'GΩ':1e9},
 conductance:{S:1,mS:1e-3,'µS':1e-6,nS:1e-9},
 capacitance:{F:1,mF:1e-3,'µF':1e-6,nF:1e-9,pF:1e-12,fF:1e-15},
 inductance:{H:1,mH:1e-3,'µH':1e-6,nH:1e-9},
 charge:{C:1,mC:1e-3,'µC':1e-6,nC:1e-9,pC:1e-12,Ah:3600,mAh:3.6},
 magneticFlux:{Wb:1,mWb:1e-3,'µWb':1e-6,nWb:1e-9,Mx:1e-8},
 fluxDensity:{T:1,mT:1e-3,'µT':1e-6,nT:1e-9,G:1e-4,mG:1e-7},
 illuminance:{lx:1,klx:1000,fc:1/.09290304},
 luminance:{'cd/m²':1,'kcd/m²':1000,'cd/ft²':1/.09290304},
 angle:{rad:1,'°':Math.PI/180,turn:2*Math.PI,arcmin:Math.PI/10800,arcsec:Math.PI/648000},
 temperatureDelta:{'ΔK':1,'Δ°C':1,'Δ°F':5/9},
 fractions:{fraction:1,'%':.01,'‰':.001,ppm:1e-6,ppb:1e-9,'parts per trillion':1e-12},
 siPrefix:{'q (quecto)':1e-30,'r (ronto)':1e-27,'y (yocto)':1e-24,'z (zepto)':1e-21,'a (atto)':1e-18,'f (femto)':1e-15,'p (pico)':1e-12,'n (nano)':1e-9,'µ (micro)':1e-6,'m (milli)':1e-3,'c (centi)':1e-2,'d (deci)':1e-1,'none':1,'da (deca)':1e1,'h (hecto)':1e2,'k (kilo)':1e3,'M (mega)':1e6,'G (giga)':1e9,'T (tera)':1e12,'P (peta)':1e15,'E (exa)':1e18,'Z (zetta)':1e21,'Y (yotta)':1e24,'R (ronna)':1e27,'Q (quetta)':1e30}
});
export const UNIT_EXPANSION_LABELS={
 time:'Elapsed time|Zeitdauer|Àkókò tí ó kọjá|Elapsed time',acceleration:'Acceleration|Beschleunigung|Ìyípadà ìyára|Acceleration',voltage:'Voltage|Spannung|Foliteji|Voltage',current:'Electric current|Elektrischer Strom|Ìṣàn iná|Electric current',resistance:'Resistance|Widerstand|Ìdènà iná|Resistance',conductance:'Conductance|Leitwert|Conductance|Conductance',capacitance:'Capacitance|Kapazität|Kapasítánsì|Capacitance',inductance:'Inductance|Induktivität|Inductance|Inductance',charge:'Electric charge|Elektrische Ladung|Ìkójọ iná|Electric charge',magneticFlux:'Magnetic flux|Magnetischer Fluss|Ìṣàn magnetic|Magnetic flux',fluxDensity:'Magnetic flux density|Magnetische Flussdichte|Density ìṣàn magnetic|Magnetic flux density',illuminance:'Illuminance|Beleuchtungsstärke|Ìmọ́lẹ̀ lórí àgbègbè|Illuminance',luminance:'Luminance|Leuchtdichte|Luminance|Luminance',angle:'Angle|Winkel|Igun|Angle',temperatureDelta:'Temperature difference|Temperaturdifferenz|Ìyàtọ̀ ìwọ̀n ooru|Temperature difference',fractions:'Dimensionless fractions|Dimensionslose Anteile|Ìpín láìsí dimension|Dimensionless fractions',siPrefix:'SI prefix scale|SI-Präfixfaktor|Ìwọ̀n SI prefix|SI prefix scale',volume:'Volume|Volumen|Ìwọ̀n omi|Volume',rotationalFrequency:'Frequency and rotation|Frequenz und Rotation|Igbohunsafẹfẹ àti ìyípo|Frequency and rotation'
};
export const UNIT_GROUP_NOTES={
 energy:'eV uses the exact SI elementary charge: 1 eV = 1.602176634×10⁻¹⁹ J. cal_th/kcal_th use the thermochemical calorie, 4.184 J per cal_th.|eV verwendet die exakte SI-Elementarladung: 1 eV = 1,602176634×10⁻¹⁹ J. cal_th/kcal_th sind thermochemische Kalorien mit 4,184 J je cal_th.|eV lo exact SI elementary charge: 1 eV = 1.602176634×10⁻¹⁹ J. cal_th/kcal_th jẹ́ thermochemical calorie, 4.184 J fún cal_th.|eV use exact SI elementary charge: 1 eV = 1.602176634×10⁻¹⁹ J. cal_th/kcal_th use thermochemical calorie, 4.184 J per cal_th.',
 illuminance:'Illuminance is luminous flux per area: 1 lx = 1 lm/m²; 1 fc = 1 lm/ft². It is not luminance in cd/m².|Beleuchtungsstärke ist Lichtstrom je Fläche: 1 lx = 1 lm/m²; 1 fc = 1 lm/ft². Keine Leuchtdichte in cd/m².|Illuminance jẹ́ luminous flux fún area: 1 lx = 1 lm/m²; 1 fc = 1 lm/ft². Kì í ṣe luminance cd/m².|Illuminance na luminous flux per area: 1 lx = 1 lm/m²; 1 fc = 1 lm/ft². No be luminance cd/m².',
 luminance:'Luminance is in cd/m² (also called nit). It cannot be converted directly to lux without geometry and photometric information.|Leuchtdichte in cd/m² (auch Nit). Keine direkte Umrechnung in Lux ohne Geometrie und photometrische Angaben.|Luminance ní cd/m² (nit). Kò lè yí sí lux láìsí geometry àti photometric information.|Luminance use cd/m² (nit). No direct conversion to lux without geometry and photometric information.',

 volume:'US and Imperial gallons are different. 1 m³ = 1,000 L; 1 Imperial gal = 4.54609 L.|US- und Imperial-Gallonen sind verschieden. 1 m³ = 1.000 L; 1 Imperial gal = 4,54609 L.|US àti Imperial gallons yàtọ̀. 1 m³ = 1,000 L; 1 Imperial gal = 4.54609 L.|US and Imperial gallons no be same. 1 m³ = 1,000 L; 1 Imperial gal = 4.54609 L.',
 power:'hp is mechanical horsepower; PS is metric horsepower. BTU_IT/h uses the International Table BTU, not the thermochemical BTU.|hp ist mechanische, PS metrische Pferdestärke. BTU_IT/h verwendet die International-Table-BTU, nicht die thermochemische BTU.|hp jẹ́ horsepower mechanical; PS jẹ́ metric. BTU_IT/h lo International Table BTU, kì í ṣe thermochemical BTU.|hp na mechanical horsepower; PS na metric. BTU_IT/h use International Table BTU, no be thermochemical BTU.',
 pressure:'Conventional mmHg and Torr are close but not identical. Atmosphere is 101,325 Pa. No gauge/absolute pressure offset is inferred.|Konventionelles mmHg und Torr sind ähnlich, aber nicht gleich. Atmosphäre = 101.325 Pa. Kein Überdruck-/Absolutdruck-Offset wird angenommen.|Conventional mmHg àti Torr sún mọ́ra ṣùgbọ́n kì í dọ́gba. Atmosphere = 101,325 Pa. Kò fi gauge/absolute pressure offset kún un.|Conventional mmHg and Torr close but no be identical. Atmosphere = 101,325 Pa. No gauge/absolute pressure offset assumed.',
 digital:'1 byte = 8 bits. Decimal kB/MB use powers of 1,000; IEC KiB/MiB use powers of 1,024. This is scalar conversion, not an exact arbitrary-width integer counter.|1 Byte = 8 Bit. Dezimale kB/MB verwenden 1.000er-, IEC-KiB/MiB 1.024er-Potenzen. Skalare Umrechnung, kein beliebig genauer Ganzzahlzähler.|1 byte = 8 bits. Decimal kB/MB lo powers 1,000; IEC KiB/MiB lo powers 1,024. Scalar conversion nìkan, kì í ṣe exact integer counter.|1 byte = 8 bits. Decimal kB/MB use powers of 1,000; IEC KiB/MiB use powers of 1,024. Scalar conversion, no be exact arbitrary-width integer counter.',
 rotationalFrequency:'Hz is cycles per second; rpm is rotations per minute. This conversion does not infer an AC generator pole count or motor slip.|Hz sind Zyklen pro Sekunde, rpm Umdrehungen pro Minute. Keine Ableitung von Generatorpolzahl oder Motorschlupf.|Hz jẹ́ cycles per second; rpm jẹ́ rotations per minute. Kò sọ generator pole count tàbí motor slip.|Hz na cycles per second; rpm na rotations per minute. This no infer generator pole count or motor slip.',
 time:'Fixed elapsed durations: day = 86,400 s; week = 7 days. These are not civil calendar days, months, working days or DST-aware intervals.|Feste Zeitdauern: Tag = 86.400 s, Woche = 7 Tage. Keine Kalender-, Monats-, Arbeitszeit- oder Sommerzeitberechnung.|Fixed durations: day = 86,400 s; week = 7 days. Kì í ṣe civil calendar, months, working days tàbí DST intervals.|Fixed durations: day = 86,400 s; week = 7 days. No be calendar days, months, working days or DST-aware intervals.',
 temperatureDelta:'Temperature differences only: Δ1 K = Δ1 °C = Δ1.8 °F. Use the separate Temperature calculator for absolute temperatures and offsets.|Nur Temperaturdifferenzen: Δ1 K = Δ1 °C = Δ1,8 °F. Für absolute Temperaturen und Offsets den Temperaturrechner verwenden.|Ìyàtọ̀ ìwọ̀n ooru nìkan: Δ1 K = Δ1 °C = Δ1.8 °F. Lo Temperature calculator fún absolute temperatures.|Temperature differences only: Δ1 K = Δ1 °C = Δ1.8 °F. Use Temperature calculator for absolute temperatures and offsets.',
 siPrefix:'Case-sensitive SI prefix factors, including the 2022 ronto/quecto/ronna/quetta prefixes. First-power scales only; use Area/Volume for squared/cubic units and Temperature for offsets.|Groß-/kleinschreibungsabhängige SI-Präfixe einschließlich Ronto/Quecto/Ronna/Quetta von 2022. Nur einfache Potenzen; Fläche/Volumen für Quadrat-/Kubikeinheiten, Temperatur für Offsets.|SI prefix factors ní case-sensitive, pẹ̀lú ronto/quecto/ronna/quetta 2022. First-power scales nìkan; lo Area/Volume fún squared/cubic units, Temperature fún offsets.|Case-sensitive SI prefix factors, including 2022 ronto/quecto/ronna/quetta. First-power scales only; use Area/Volume for squared/cubic units and Temperature for offsets.'
};
