import test from 'node:test';import assert from 'node:assert/strict';import {signalParameters,signalAt,signalMetrics,signalTrace,signalCSV} from '../src/signal-model.js';
const base={waveform:'sine',frequency:50,sampleRate:1000,amplitude:2,offset:0,phase:0,windowMs:60,verticalRange:5};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-11,`${a} != ${b}`);
test('all four waveform values and analytic RMS use the actual amplitude and offset',()=>{
 for(const [waveform,quarter,rms]of [['sine',2,Math.SQRT2],['square',2,2],['triangle',2,2/Math.sqrt(3)],['sawtooth',1,2/Math.sqrt(3)]]){
  const p={...base,waveform};close(signalAt(p,.005),quarter);close(signalMetrics(p).rms,rms);close(signalMetrics({...p,offset:3}).rms,Math.sqrt(9+rms*rms));close(signalMetrics({...p,amplitude:0,offset:-3}).rms,3);
 }
 close(signalAt({...base,phase:90},0),2);close(signalAt({...base,waveform:'square'},.01),-2);
});
test('time and amplitude edits change the underlying waveform rather than a fixed visual template',()=>{
 close(signalAt(base,.005),2);close(signalAt({...base,frequency:100},.005),0);close(signalAt({...base,amplitude:4},.005),4);close(signalAt({...base,offset:1},.005),3);
 close(signalMetrics(base).period,.02);assert.equal(signalMetrics(base).peakToPeak,4);assert.equal(signalMetrics(base).samplesPerCycle,20);
});
test('sample markers are generated at actual sampling times and display stride is explicit',()=>{
 const t=signalTrace(base);assert.equal(t.totalSampleCount,61);assert.equal(t.stride,1);assert.equal(t.samples.length,61);close(t.samples[5].time,.005);close(t.samples[5].value,2);
 const dense=signalTrace({...base,sampleRate:1e12});assert.ok(dense.samples.length<=512);assert.ok(dense.stride>1);close(dense.samples[1].time,dense.samples[1].index/1e12);
 const csv=signalCSV(dense);assert.match(csv,/displayed sample subset only/);assert.match(csv,new RegExp('displayStride='+dense.stride));assert.equal(csv.trim().split('\n').length,dense.samples.length+4);
});
test('unsupported/invalid parameters and unresolved display windows never produce a plausible trace',()=>{
 for(const [key,value]of [['waveform','fake'],['frequency',0],['sampleRate',Infinity],['amplitude',-1],['phase',NaN],['offset','2'],['windowMs',0],['verticalRange',0]])assert.throws(()=>signalTrace({...base,[key]:value}));
 assert.throws(()=>signalTrace({...base,frequency:1000}),{message:'resolution'});assert.throws(()=>signalParameters({}));assert.throws(()=>signalAt({...base,waveform:'fake'},0));
});
