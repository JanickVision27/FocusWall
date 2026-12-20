import type { SessionKind, Stage } from './types';
export const quickStages: {stage:Stage; part:number}[] = [{stage:'Pause',part:30},{stage:'Breathe',part:90},{stage:'Observe',part:90},{stage:'Redirect',part:60},{stage:'Return',part:30}];
export function stageAt(type:SessionKind, elapsed:number, duration:number): {stage:Stage; index:number} {
 const stages=quickStages;
 if(type!=='impulse'&&type!=='quick') return {stage:type==='breathe'?'Breathe':'Complete',index:0};
 const total=stages.reduce((n,s)=>n+s.part,0); let offset=0;
 for(let i=0;i<stages.length;i++){offset += duration*stages[i].part/total;if(elapsed<offset||i===stages.length-1)return {stage:stages[i].stage,index:i};}
 return {stage:'Complete',index:stages.length-1};
}
export function stageBounds(duration:number){const total=quickStages.reduce((n,s)=>n+s.part,0);let start=0;return quickStages.map(s=>{const seconds=duration*s.part/total;const item={stage:s.stage,start,end:start+seconds};start+=seconds;return item;});}
