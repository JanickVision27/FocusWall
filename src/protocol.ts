import type { SessionKind, Stage } from './types';
export const quickStages: {stage:Stage; part:number}[] = [{stage:'Pause',part:30},{stage:'Breathe',part:90},{stage:'Observe',part:90},{stage:'Redirect',part:60},{stage:'Return',part:30}];
export const preworkStages: {stage:Stage; part:number}[] = [{stage:'Prepare',part:36},{stage:'Settle',part:36},{stage:'Breathe',part:36},{stage:'Redirect',part:36},{stage:'Return',part:36}];
export function stageAt(type:SessionKind, elapsed:number, duration:number): {stage:Stage; index:number} {
 const stages=type==='prework'?preworkStages:quickStages;
 if(type!=='quick'&&type!=='prework') return {stage:type==='breathe'?'Breathe':'Complete',index:0};
 const total=stages.reduce((n,s)=>n+s.part,0); let offset=0;
 for(let i=0;i<stages.length;i++){offset += duration*stages[i].part/total;if(elapsed<offset||i===stages.length-1)return {stage:stages[i].stage,index:i};}
 return {stage:'Complete',index:stages.length-1};
}
export function stageBounds(type:SessionKind,duration:number){const stages=type==='prework'?preworkStages:quickStages;const total=stages.reduce((n,s)=>n+s.part,0);let start=0;return stages.map(s=>{const seconds=duration*s.part/total;const item={stage:s.stage,start,end:start+seconds};start+=seconds;return item;});}
