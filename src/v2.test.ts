import { describe, expect, it, vi } from 'vitest';
import { AmbientAudio, validateLocalAudioFile } from './audio';
import { messages } from './data/messages';
import { pickMessage } from './data/messageEngine';
import { stageAt } from './protocol';
import { minutesToSeconds } from './duration';
import { breathPhaseAt } from './breathing';
import { defaults, readLocal, readPreferences, writeLocal } from './storage';

describe('session duration selection',()=>{
 it('converts selected minutes accurately, including one and twenty minutes',()=>{
  expect(minutesToSeconds(1)).toBe(60);expect(minutesToSeconds(20)).toBe(1200);expect(minutesToSeconds(60)).toBe(3600);
 });
 it('safely clamps invalid and out-of-range values',()=>{
  expect(minutesToSeconds(0)).toBe(60);expect(minutesToSeconds(999)).toBe(10800);expect(minutesToSeconds(Number.NaN)).toBe(60);
 });
});
describe('reset protocol',()=>{
 it('moves through impulse-control stages while legacy quick records remain compatible',()=>{
  expect([0,30,120,210,270].map(s=>stageAt('impulse',s,300).stage)).toEqual(['Pause','Breathe','Observe','Redirect','Return']);
  expect(stageAt('quick',120,300).stage).toBe('Observe');
 });
 it('keeps Wall Challenge out of the guided stage protocol',()=>{
  expect(stageAt('wall',0,600).stage).toBe('Complete');
 });
 it('scales stage boundaries proportionally for a custom duration',()=>{
  expect([0,18,72,126,162].map(s=>stageAt('impulse',s,180).stage)).toEqual(['Pause','Breathe','Observe','Redirect','Return']);
 });
 it('selects an unseen message from the current stage category when possible',()=>{
  const first=pickMessage('Pause',[],[],()=>0);const next=pickMessage('Pause',[first],[],()=>0);
  expect(first).not.toBe(next);expect(messages.acknowledge).toContain(first);expect(messages.acknowledge).toContain(next);
 });
 it('provides a large non-empty library of supportive copy',()=>{
  const all=Object.values(messages).flat();expect(all.length).toBeGreaterThanOrEqual(60);expect(new Set(all).size).toBe(all.length);
 });
});
describe('breathing phase',()=>{
 it('keeps inhale and exhale labels aligned to the configured cycle',()=>{
  expect(breathPhaseAt(3999,4,6)).toMatchObject({inhaling:true,secondsRemaining:1});
  expect(breathPhaseAt(4000,4,6)).toMatchObject({inhaling:false,secondsRemaining:6});
  expect(breathPhaseAt(10000,4,6)).toMatchObject({inhaling:true,secondsRemaining:4});
 });
 it('uses custom inhale and exhale proportions for the animation phase',()=>{
  expect(breathPhaseAt(5000,3,7)).toMatchObject({cycleSeconds:10,inhaleSeconds:3,phaseSeconds:5,inhaling:false,secondsRemaining:5});
 });
});
describe('safe local storage',()=>{
 it('uses defaults on corrupt or absent values and merges valid preferences',()=>{
  const values=new Map<string,string>();Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>values.set(k,v),removeItem:(k:string)=>values.delete(k)}});
  expect(readLocal('missing','ok')).toBe('ok');values.set('broken','{');expect(readLocal('broken','safe')).toBe('safe');
  writeLocal('fw-v2-preferences',{quickMinutes:3});expect(readPreferences().quickMinutes).toBe(3);expect(readPreferences().defaultScene).toBe(defaults.defaultScene);
 });
});

describe('local audio selection and engine',()=>{
 it('validates personal audio locally without accepting oversized or non-audio files',()=>{
  expect(validateLocalAudioFile({type:'audio/mpeg',size:1024})).toBeNull();
  expect(validateLocalAudioFile({type:'text/plain',size:10})).toMatch(/valid audio/);
  expect(validateLocalAudioFile({type:'audio/wav',size:101*1024*1024})).toMatch(/100 MB/);
 });
 it('starts synthesized ambience, supports pause/resume and volume, then closes cleanly',async()=>{
  const parameter={setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn(),cancelScheduledValues:vi.fn(),setTargetAtTime:vi.fn()};
  const makeNode=()=>{const node:any={connect:vi.fn(),start:vi.fn(),stop:vi.fn(),frequency:{value:0},gain:parameter};node.connect.mockImplementation(()=>node);return node};
  const source=makeNode();const oscillator=makeNode();const filter=makeNode();const gain=makeNode();
  const context:any={sampleRate:100,currentTime:0,state:'suspended',destination:{},createBuffer:vi.fn((_:number,length:number)=>({getChannelData:()=>new Float32Array(length)})),createBufferSource:vi.fn(()=>source),createBiquadFilter:vi.fn(()=>filter),createGain:vi.fn(()=>gain),createOscillator:vi.fn(()=>oscillator),resume:vi.fn(async()=>{context.state='running'}),suspend:vi.fn(async()=>{context.state='suspended'}),close:vi.fn(async()=>{context.state='closed'})};
  const oldContext=Object.getOwnPropertyDescriptor(globalThis,'AudioContext');const oldWindow=Object.getOwnPropertyDescriptor(globalThis,'window');
  Object.defineProperty(globalThis,'AudioContext',{configurable:true,value:vi.fn(()=>context)});
  Object.defineProperty(globalThis,'window',{configurable:true,value:{setTimeout:(fn:()=>void)=>{fn();return 1}}});
  try{const engine=new AmbientAudio('Soft ocean',40);expect(source.start).toHaveBeenCalled();await engine.resume();expect(context.resume).toHaveBeenCalled();engine.pause();expect(context.suspend).toHaveBeenCalled();engine.setVolume(25);expect(parameter.setTargetAtTime).toHaveBeenCalled();await engine.dispose();expect(source.stop).toHaveBeenCalled();expect(context.close).toHaveBeenCalled()}finally{
   if(oldContext)Object.defineProperty(globalThis,'AudioContext',oldContext);else delete (globalThis as {AudioContext?:unknown}).AudioContext;
   if(oldWindow)Object.defineProperty(globalThis,'window',oldWindow);else delete (globalThis as {window?:unknown}).window;
  }
 });
});
