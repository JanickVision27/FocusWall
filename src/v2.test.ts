import { describe, expect, it } from 'vitest';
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
