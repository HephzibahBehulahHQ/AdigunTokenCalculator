export const PAIRED_LIMITS=Object.freeze({rows:2000,characters:64000,magnitude:1e12,minimum:1e-12});
const fail=field=>{throw Object.assign(new RangeError('paired-data'),{field});};
export function parseSeries(text,field='observed'){
 if(typeof text!=='string'||text.length>PAIRED_LIMITS.characters||!text.trim())fail(field);
 const chunks=text.trim().split(/[,;\n]/);if(chunks.some(x=>!x.trim()))fail(field);
 const tokens=chunks.flatMap(x=>x.trim().split(/\s+/));if(tokens.length>PAIRED_LIMITS.rows)fail(field);
 return tokens.map(x=>{if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(x))fail(field);const n=Number(x);if(!Number.isFinite(n)||(n===0&&/[1-9]/.test(x.split(/e/i)[0]))||Math.abs(n)>1e12||(n!==0&&Math.abs(n)<1e-12))fail(field);return n;});
}
function sum(values){let total=0,correction=0;for(const value of values){const adjusted=value-correction,next=total+adjusted;correction=(next-total)-adjusted;total=next;}return total;}
export function rSquaredFromSums(sse,sst){
 if(typeof sse!=='number'||!Number.isFinite(sse)||sse<0||sse>1e30||(sse!==0&&sse<1e-24))fail('sse');
 if(typeof sst!=='number'||!Number.isFinite(sst)||sst<1e-24||sst>1e30)fail('sst');
 return 1-sse/sst;
}
export function pairedDataMetrics(observedText,predictedText){
 const observed=parseSeries(observedText,'observed'),predicted=parseSeries(predictedText,'predicted');if(observed.length!==predicted.length)fail('predicted');
 const n=observed.length,mean=sum(observed)/n,predictedMean=sum(predicted)/n;
 const residuals=observed.map((x,i)=>x-predicted[i]),sse=sum(residuals.map(x=>x*x)),sst=sum(observed.map(x=>(x-mean)**2)),predictionVariation=sum(predicted.map(x=>(x-predictedMean)**2));
 const mae=sum(residuals.map(Math.abs))/n,mse=sse/n,rmse=Math.sqrt(mse);
 const mape=observed.some(x=>x===0)?null:100*sum(observed.map((x,i)=>Math.abs(residuals[i])/Math.abs(x)))/n;
 const smape=200*sum(observed.map((x,i)=>{const denominator=Math.abs(x)+Math.abs(predicted[i]);return denominator===0?0:Math.abs(residuals[i])/denominator;}))/n;
 const correlation=n<2||sst===0||predictionVariation===0?null:Math.max(-1,Math.min(1,sum(observed.map((x,i)=>((x-mean)/Math.sqrt(sst))*((predicted[i]-predictedMean)/Math.sqrt(predictionVariation))))));
 return {observed,predicted,count:n,metrics:{mae,mse,rmse,mape,correlation,rSquared:n<2||sst===0?null:1-sse/sst,smape},sse,sst,smapeConvention:'200/n sum |y-yhat|/(|y|+|yhat|); zero/zero contribution = 0'};
}
export function populationVariation(valuesText){
 const values=parseSeries(valuesText,'values'),count=values.length,mean=sum(values)/count,sd=Math.sqrt(sum(values.map(x=>(x-mean)**2))/count),cv=mean===0?null:100*sd/Math.abs(mean);
 if(cv!==null&&!Number.isFinite(cv))fail('values');
 return{values,count,metrics:{populationMean:mean,populationStd:sd,coefficientVariation:cv}};
}
export function weightedAverage(valuesText,weightsText){
 const values=parseSeries(valuesText,'values'),weights=parseSeries(weightsText,'weights');if(values.length!==weights.length)fail('weights');const totalWeight=sum(weights);if(totalWeight===0)fail('weights');const value=sum(values.map((x,i)=>x*weights[i]))/totalWeight;if(!Number.isFinite(value))fail('weights');return{values,weights,count:values.length,totalWeight,metrics:{weightedMean:value===0?0:value}};
}
