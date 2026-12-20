import { describe, expect, it } from 'vitest';
import { messages } from './data/messages';
import { pickMessage } from './data/messageEngine';
import { stageAt } from './protocol';
import { defaults, readLocal, readPreferences, writeLocal } from './storage';

describe('reset protocol',()=>{
 it('moves through pause, breath, observe, redirect and return',()=>{
  expect([0,30,120,210,270].map(s=>stageAt('quick',s,300).stage)).toEqual(['Pause','Breathe','Observe','Redirect','Return']);
 });
 it('scales stage boundaries proportionally for a custom duration',()=>{
  expect([0,18,72,126,162].map(s=>stageAt('quick',s,180).stage)).toEqual(['Pause','Breathe','Observe','Redirect','Return']);
 });
 it('selects an unseen message from the current stage category when possible',()=>{
  const first=pickMessage('Pause',[],[],()=>0);const next=pickMessage('Pause',[first],[],()=>0);
  expect(first).not.toBe(next);expect(messages.acknowledge).toContain(first);expect(messages.acknowledge).toContain(next);
 });
 it('provides a large non-empty library of supportive copy',()=>{
  const all=Object.values(messages).flat();expect(all.length).toBeGreaterThanOrEqual(60);expect(new Set(all).size).toBe(all.length);
 });
});
describe('safe local storage',()=>{
 it('uses defaults on corrupt or absent values and merges valid preferences',()=>{
  const values=new Map<string,string>();Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>values.set(k,v),removeItem:(k:string)=>values.delete(k)}});
  expect(readLocal('missing','ok')).toBe('ok');values.set('broken','{');expect(readLocal('broken','safe')).toBe('safe');
  writeLocal('fw-v2-preferences',{quickMinutes:3});expect(readPreferences().quickMinutes).toBe(3);expect(readPreferences().defaultScene).toBe(defaults.defaultScene);
 });
});
