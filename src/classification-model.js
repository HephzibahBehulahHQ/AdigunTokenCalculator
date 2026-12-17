export const COUNT_FIELDS=Object.freeze(['truePositiveCount','falsePositiveCount','trueNegativeCount','falseNegativeCount']);
const fail=(code,field)=>{throw Object.assign(new RangeError(code),field?{field}:{});};
export function classificationMetrics(counts){
 const clean={};for(const field of COUNT_FIELDS){const value=counts?.[field];if(typeof value!=='number'||!Number.isSafeInteger(value)||value<0||value>1e12)fail('number',field);clean[field]=value;}
 const {truePositiveCount:tp,falsePositiveCount:fp,trueNegativeCount:tn,falseNegativeCount:fn}=clean,total=tp+fp+tn+fn;
 if(total===0)fail('classification-empty');
 const ratio=(numerator,denominator)=>denominator?100*numerator/denominator:null;
 const values=[ratio(tp,tp+fp),ratio(tp,tp+fn),ratio(tn,tn+fp),ratio(2*tp,2*tp+fp+fn),ratio(tp+tn,total)];
 const names=['precisionPercent','recallPercent','specificityPercent','f1Percent','accuracyPercent'];
 const reasonCodes=['no-predicted-positives','no-actual-positives','no-actual-negatives','no-positive-observations-or-predictions','no-observations'];
 return {model:'binary-classification-counts',units:{counts:'observations',scores:'percent'},counts:clean,total,values,metrics:{...Object.fromEntries(names.map((name,i)=>[name,values[i]])),falsePositiveRatePercent:ratio(fp,fp+tn)},undefinedReasons:{...Object.fromEntries(names.flatMap((name,i)=>values[i]===null?[[name,reasonCodes[i]]]:[])),...(fp+tn===0?{falsePositiveRatePercent:'no-actual-negatives'}:{})}};
}
export function classificationValues(tp,fp,tn,fn){return classificationMetrics({truePositiveCount:tp,falsePositiveCount:fp,trueNegativeCount:tn,falseNegativeCount:fn}).values;}
export function f1FromRates(precisionPercent,recallPercent){
 for(const[field,value]of Object.entries({precisionPercent,recallPercent}))if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>100)fail('classification-rates',field);
 const zeroConvention=precisionPercent+recallPercent===0;
 return {model:'f1-from-defined-rates',units:'percent',precisionPercent,recallPercent,f1Percent:zeroConvention?0:2*Math.min(precisionPercent,recallPercent)/(1+Math.min(precisionPercent,recallPercent)/Math.max(precisionPercent,recallPercent)),zeroConvention,equation:'F1 = 2PR / (P + R)'};
}
