export type SceneId = 'plain'|'linen'|'plaster'|'stone'|'dusk'|'forest'|'ocean'|'rain'|'mountain'|'wall-photo';
export type SessionKind = 'wall'|'impulse'|'quick'|'focus'|'breathe'|'workplace';
export type Stage = 'Pause'|'Breathe'|'Observe'|'Redirect'|'Return'|'Complete';
export type Sound = 'Silence'|'Gentle rain'|'Soft ocean'|'Brown noise'|'Pink noise'|'Gentle wind';
export interface Preferences { quickMinutes:number; defaultScene:SceneId; focusMinutes:number; sound:Sound; volume:number; breathing:boolean; inhale:number; exhale:number; supportMessages:boolean; customMessages:string[]; messageInterval:number; showTimer:boolean; completionSound:boolean; reducedMotion:boolean; historyEnabled:boolean; timerPosition:'top'|'left'|'right'; }
export interface SessionRecord { id:string; date:string; type:SessionKind|'prework'; plannedSeconds:number; actualSeconds:number; status:'completed'|'ended'; scene:SceneId; task?:string; }
