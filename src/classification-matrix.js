import{classificationCopy}from'./classification-copy.js';
import{classificationMetrics}from'./classification-model.js';
import{formatNumber}from'./format.js';
const labels={
 en:['Binary confusion matrix — observation counts','Actual / predicted','Predicted positive','Predicted negative','Actual positive','Actual negative'],
 de:['Binäre Konfusionsmatrix — Beobachtungsanzahl','Tatsächlich / vorhergesagt','Positiv vorhergesagt','Negativ vorhergesagt','Tatsächlich positiv','Tatsächlich negativ'],
 yo:['Binary confusion matrix — iye àkíyèsí','Gidi / àsọtẹ́lẹ̀','Àsọtẹ́lẹ̀ positive','Àsọtẹ́lẹ̀ negative','Positive gidi','Negative gidi'],
 pcm:['Binary confusion matrix — observation counts','Actual / predicted','Predicted positive','Predicted negative','Actual positive','Actual negative']
};
export function classificationMatrixCells(counts){const{counts:c}=classificationMetrics(counts);return[[['TP',c.truePositiveCount],['FN',c.falseNegativeCount]],[['FP',c.falsePositiveCount],['TN',c.trueNegativeCount]]];}
export function appendClassificationMatrix(container,counts,locale='en'){
 const cells=classificationMatrixCells(counts),report=classificationMetrics(counts),copy=labels[locale]||labels.en;
 container.querySelector('.classification-matrix')?.remove();container.querySelector('[data-classification-fpr]')?.remove();
 const doc=container.ownerDocument,make=(tag,text)=>{const n=doc.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 const table=make('table'),head=make('thead'),header=make('tr'),body=make('tbody');table.className='classification-matrix';table.append(make('caption',copy[0]));
 for(const text of copy.slice(1,4)){const th=make('th',text);th.scope='col';header.append(th);}head.append(header);
 for(let i=0;i<2;i++){const row=make('tr'),th=make('th',copy[i+4]);th.scope='row';row.append(th);for(const[name,count]of cells[i]){const td=make('td',name+': '+formatNumber(count,locale,0));td.dataset.matrixCell=name;row.append(td);}body.append(row);}
 table.append(head,body);container.append(table);const fpr=make('p'),value=report.metrics.falsePositiveRatePercent;fpr.className='notice';fpr.dataset.classificationFpr='';fpr.textContent=classificationCopy(locale).falsePositiveRateLabel+' = 100 FP / (FP + TN) = '+(value===null?classificationCopy(locale).undefined[2]:formatNumber(value,locale,3,true)+' %');container.append(fpr);return table;
}
