import { messages, stageMessages } from './messages';
import type { Stage } from '../types';
export function pickMessage(stage:Stage,seen:string[],custom:string[]=[],random=Math.random):string{
 const category=stageMessages[stage]??'compassion';
 const pool=[...(messages[category]??messages.compassion),...custom.filter(Boolean)];
 const fresh=pool.filter(message=>!seen.includes(message));
 const choices=fresh.length?fresh:pool;
 return choices[Math.min(choices.length-1,Math.floor(random()*choices.length))];
}
