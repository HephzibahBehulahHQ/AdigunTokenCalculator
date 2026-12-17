import{formatNumber}from'./format.js';
export function formatUnitValue(value,notation='standard',significantDigits=6,locale='en'){
 if(typeof value!=='number'||!Number.isFinite(value)||!['standard','scientific','engineering'].includes(notation))throw Error('number');
 if(notation==='standard')return formatNumber(value,locale,8,true);
 if(!Number.isInteger(significantDigits)||significantDigits<1||significantDigits>15)throw Error('number');
 return new Intl.NumberFormat(locale,{notation,minimumSignificantDigits:significantDigits,maximumSignificantDigits:significantDigits,useGrouping:false}).format(value);
}
export const NOTATION_COPY={
 en:{field:'Output notation',digits:'Displayed significant digits (1–15)',standard:'Standard / automatic',scientific:'Scientific notation',engineering:'Engineering notation (10³ steps)',note:'Notation changes the displayed representation only. Significant digits do not certify measurement accuracy. E means ×10 raised to the following exponent; engineering exponents are multiples of 3.'},
 de:{field:'Ausgabenotation',digits:'Angezeigte signifikante Stellen (1–15)',standard:'Standard / automatisch',scientific:'Wissenschaftliche Notation',engineering:'Technische Notation (10³-Schritte)',note:'Die Notation ändert nur die Darstellung. Signifikante Stellen bestätigen keine Messgenauigkeit. E bedeutet ×10 hoch dem folgenden Exponenten; technische Exponenten sind Vielfache von 3.'},
 yo:{field:'Notation fún èsì',digits:'Significant digits tí a fi hàn (1–15)',standard:'Standard / automatic',scientific:'Scientific notation',engineering:'Engineering notation (ìgbésẹ̀ 10³)',note:'Notation yí bí nọ́ńbà ṣe hàn nìkan. Significant digits kì í jẹ́ ìjẹ́rìí accuracy ìwọ̀n. E túmọ̀ sí ×10 sí exponent tó tẹ̀lé; engineering exponents jẹ́ multiples of 3.'},
 pcm:{field:'Output notation',digits:'Significant digits to display (1–15)',standard:'Standard / automatic',scientific:'Scientific notation',engineering:'Engineering notation (10³ steps)',note:'Notation only change how number display. Significant digits no certify measurement accuracy. E mean ×10 raised to the exponent wey follow; engineering exponents na multiples of 3.'}
};
