import type { Preferences, SceneId, SessionRecord } from './types';
export const defaults: Preferences = { quickMinutes:5, defaultScene:'plaster', focusMinutes:25, sound:'Silence', volume:22, breathing:true, inhale:4, exhale:6, supportMessages:true, customMessages:[], messageInterval:18, showTimer:true, completionSound:false, reducedMotion:false, historyEnabled:true, timerPosition:'top' };
export function readLocal<T>(key:string,fallback:T):T{try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw) as T:fallback}catch{return fallback}}
export function writeLocal<T>(key:string,value:T){try{localStorage.setItem(key,JSON.stringify(value))}catch{/* Storage may be unavailable or full. */}}
export function readPreferences(){
 const saved=readLocal<Partial<Preferences>>('fw-v2-preferences',{});
 const legacyScene=readLocal<string>('fw-scene',defaults.defaultScene);
 const legacyDuration=readLocal<number>('fw-duration',25);
 return {...defaults,defaultScene:(saved.defaultScene??(legacyScene as SceneId)),focusMinutes:saved.focusMinutes??legacyDuration,showTimer:saved.showTimer??readLocal('fw-show-timer',true),timerPosition:saved.timerPosition??readLocal('fw-timer-position','top'),sound:saved.sound??readLocal('fw-sound','Silence'),volume:saved.volume??readLocal('fw-volume',22),...saved};
}
export function readHistory(){
 const saved=readLocal<SessionRecord[]|null>('fw-v2-history',null);
 if(saved)return saved;
 const names:Record<string,SceneId>={'Warm linen':'linen','Plain ivory':'plain','Soft plaster':'plaster','Still stone':'stone','Blue hour':'dusk','Forest hush':'forest','Open water':'ocean','Rain on glass':'rain','Faraway peaks':'mountain'};
 const old=readLocal<{date:string;seconds:number;scene:string;done:boolean}[]>('fw-history',[]);
 return old.map((r,i)=>({id:`legacy-${i}-${r.date}`,date:r.date,type:'focus' as const,plannedSeconds:r.seconds,actualSeconds:r.seconds,status:r.done?'completed' as const:'ended' as const,scene:names[r.scene]??'linen'}));
}
