import type { Sound } from './types';
export const MAX_LOCAL_AUDIO_BYTES=100*1024*1024;
export function validateLocalAudioFile(file:Pick<File,'type'|'size'>):string|null{
 if(!file.type.startsWith('audio/'))return 'Choose a valid audio file.';
 if(file.size>MAX_LOCAL_AUDIO_BYTES)return 'Choose an audio file smaller than 100 MB.';
 return null;
}
export class AmbientAudio {
 private context:AudioContext; private source:AudioBufferSourceNode; private gain:GainNode; private lfo?:OscillatorNode;
 constructor(sound:Sound,volume:number){
  this.context=new AudioContext();const length=this.context.sampleRate*4;const buffer=this.context.createBuffer(1,length,this.context.sampleRate);const data=buffer.getChannelData(0);
  let brown=0;for(let i=0;i<length;i++){const white=Math.random()*2-1;brown=(brown+0.02*white)/1.02;data[i]=sound==='Brown noise'?brown*3.5:sound==='Pink noise'?white*.18+(i?data[i-1]*.82:0):white*.26;}
  this.source=this.context.createBufferSource();this.source.buffer=buffer;this.source.loop=true;
  const filter=this.context.createBiquadFilter();filter.type=sound==='Gentle rain'?'highpass':'lowpass';filter.frequency.value=({'Gentle rain':780,'Soft ocean':320,'Brown noise':260,'Pink noise':950,'Gentle wind':180} as Record<string,number>)[sound]??500;
  this.gain=this.context.createGain();this.gain.gain.setValueAtTime(0,this.context.currentTime);this.gain.gain.linearRampToValueAtTime(Math.max(0,Math.min(1,volume/100))*.13,this.context.currentTime+1.8);
  this.source.connect(filter).connect(this.gain).connect(this.context.destination);this.source.start();
  if(sound==='Soft ocean'||sound==='Gentle wind'){this.lfo=this.context.createOscillator();const depth=this.context.createGain();this.lfo.frequency.value=sound==='Soft ocean'?.1:.06;depth.gain.value=.035;this.lfo.connect(depth).connect(this.gain.gain);this.lfo.start();}
 }
 async resume(){if(this.context.state==='suspended')await this.context.resume()}
 pause(){void this.context.suspend()}
 setVolume(value:number){const now=this.context.currentTime;this.gain.gain.cancelScheduledValues(now);this.gain.gain.setTargetAtTime(Math.max(0,Math.min(1,value/100))*.13,now,.16)}
 async dispose(){const now=this.context.currentTime;this.gain.gain.cancelScheduledValues(now);this.gain.gain.setTargetAtTime(0,now,.35);window.setTimeout(()=>{try{this.source.stop();this.lfo?.stop();void this.context.close()}catch{/* already stopped */}},400)}
}
