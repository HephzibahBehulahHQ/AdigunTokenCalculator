// Ideal periodic mathematical signals. No hardware capture or user-code execution.
export const WAVEFORMS=Object.freeze(['sine','square','triangle','sawtooth']);
const fail=()=>{throw new RangeError('signal')};
export function signalParameters(raw){
 const ranges={frequency:[1e-12,1e12],sampleRate:[1e-12,1e12],amplitude:[0,1e9],offset:[-1e9,1e9],phase:[-360000,360000],windowMs:[1e-9,10000],verticalRange:[1e-9,1e10]};
 const result={waveform:raw.waveform};if(!WAVEFORMS.includes(result.waveform))fail();
 for(const [key,[min,max]]of Object.entries(ranges)){const n=raw[key];if(typeof n!=='number'||!Number.isFinite(n)||n<min||n>max)fail();result[key]=n;}return result;
}
function valueAt(p,time){
 if(!Number.isFinite(time))fail();const cycles=p.frequency*time+p.phase/360,u=((cycles%1)+1)%1;
 let unit;
 if(p.waveform==='sine')unit=Math.sin(2*Math.PI*u);
 else if(p.waveform==='square')unit=u<0.5?1:-1;
 else if(p.waveform==='triangle')unit=u<.25?4*u:u<.75?2-4*u:4*u-4;
 else unit=2*(cycles-Math.floor(cycles+.5));
 return p.offset+p.amplitude*unit;
}
export function signalAt(raw,time){return valueAt(signalParameters(raw),time);}
export function signalMetrics(raw){const p=signalParameters(raw),factor=p.waveform==='sine'?.5:p.waveform==='square'?1:1/3;return {period:1/p.frequency,peakToPeak:2*p.amplitude,rms:Math.sqrt(p.offset*p.offset+p.amplitude*p.amplitude*factor),mean:p.offset,samplesPerCycle:p.sampleRate/p.frequency,nyquist:p.sampleRate/2};}
export function signalTrace(raw){
 const p=signalParameters(raw),seconds=p.windowMs/1000;
 if(p.frequency*seconds>32)throw new RangeError('resolution');
 const continuous=Array.from({length:1025},(_,i)=>{const time=i*seconds/1024;return {time,value:valueAt(p,time)}});
 const count=Math.floor(p.sampleRate*seconds)+1,stride=Math.max(1,Math.ceil(count/512)),samples=[];
 for(let index=0;index<count;index+=stride){const time=index/p.sampleRate;samples.push({index,time,value:valueAt(p,time)})}
 return {parameters:p,seconds,continuous,samples,totalSampleCount:count,stride,metrics:signalMetrics(p)};
}
export function signalCSV(trace){
 return ['# HB ideal mathematical signal; displayed sample subset only', '# '+JSON.stringify(trace.parameters),'# totalSampleCount='+trace.totalSampleCount+',displayStride='+trace.stride,'sample_index,time_seconds,voltage_volts',...trace.samples.map(x=>[x.index,x.time,x.value].join(','))].join('\n')+'\n';
}
