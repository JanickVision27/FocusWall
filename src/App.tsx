import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, AudioLines, Check, ChevronDown, CircleHelp, Clock3, Expand, Leaf, Pause, Play, Plus, RotateCcw, Settings2, Volume2, VolumeX, Wind, X } from 'lucide-react';

type Scene = { id: string; name: string; kind: 'wall' | 'nature'; css: string; caption: string };
type RecordItem = { date: string; seconds: number; scene: string; done: boolean };
const scenes: Scene[] = [
  { id: 'plain', name: 'Plain ivory', kind: 'wall', css: 'wall-plain', caption: 'A little room to think.' },
  { id: 'linen', name: 'Warm linen', kind: 'wall', css: 'wall-linen', caption: 'A little room to think.' },
  { id: 'plaster', name: 'Soft plaster', kind: 'wall', css: 'wall-plaster', caption: 'Quiet, in its simplest form.' },
  { id: 'stone', name: 'Still stone', kind: 'wall', css: 'wall-stone', caption: 'Let the noise settle.' },
  { id: 'dusk', name: 'Blue hour', kind: 'wall', css: 'wall-dusk', caption: 'Somewhere between day and night.' },
  { id: 'forest', name: 'Forest hush', kind: 'nature', css: 'nature-forest', caption: 'Take the slower path.' },
  { id: 'ocean', name: 'Open water', kind: 'nature', css: 'nature-ocean', caption: 'A wider kind of quiet.' },
  { id: 'rain', name: 'Rain on glass', kind: 'nature', css: 'nature-rain', caption: 'Nothing to do but be here.' },
  { id: 'mountain', name: 'Faraway peaks', kind: 'nature', css: 'nature-mountain', caption: 'Find your own horizon.' },
];
const presets = [1, 3, 5, 10, 15, 20, 30, 45, 60];
const sounds = ['Silence', 'Rain', 'Ocean', 'Forest', 'Wind', 'River', 'Fireplace'];
const load = <T,>(key: string, fallback: T): T => { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; } };
const fmt = (n: number) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;

export default function App() {
  const [sceneId, setSceneId] = useState(() => load('fw-scene', 'linen'));
  const [duration, setDuration] = useState(() => load('fw-duration', 10));
  const [custom, setCustom] = useState('');
  const [sound, setSound] = useState(() => load('fw-sound', 'Silence'));
  const [volume, setVolume] = useState(() => load('fw-volume', 35));
  const [mode, setMode] = useState<'Focus' | 'Breathe' | 'Workplace'>('Focus');
  const [running, setRunning] = useState(false);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(duration * 60);
  const [showTimer, setShowTimer] = useState(() => load('fw-show-timer', true));
  const [timerPosition, setTimerPosition] = useState<'top' | 'left' | 'right'>(() => load('fw-timer-position', 'top'));
  const [panel, setPanel] = useState<'history' | 'settings' | null>(null);
  const [history, setHistory] = useState<RecordItem[]>(() => load('fw-history', []));
  const [isSession, setIsSession] = useState(false);
  const [muted, setMuted] = useState(false);
  const [breath, setBreath] = useState(true);
  const audioRef = useRef<AudioContext | null>(null);
  const noiseRef = useRef<AudioBufferSourceNode | null>(null);
  const scene = scenes.find(s => s.id === sceneId) ?? scenes[0];
  const daily = useMemo(() => history.filter(h => new Date(h.date).toDateString() === new Date().toDateString()).reduce((a, h) => a + h.seconds, 0), [history]);
  useEffect(() => { localStorage.setItem('fw-scene', JSON.stringify(sceneId)); }, [sceneId]);
  useEffect(() => { localStorage.setItem('fw-duration', JSON.stringify(duration)); }, [duration]);
  useEffect(() => { localStorage.setItem('fw-sound', JSON.stringify(sound)); }, [sound]);
  useEffect(() => { localStorage.setItem('fw-volume', JSON.stringify(volume)); }, [volume]);
  useEffect(() => { localStorage.setItem('fw-show-timer', JSON.stringify(showTimer)); }, [showTimer]);
  useEffect(() => { localStorage.setItem('fw-timer-position', JSON.stringify(timerPosition)); }, [timerPosition]);
  useEffect(() => { localStorage.setItem('fw-history', JSON.stringify(history)); }, [history]);
  useEffect(() => { if (!running || !endAt) return; const tick = () => { const n = Math.max(0, Math.ceil((endAt - Date.now()) / 1000)); setRemaining(n); if (n === 0) { setRunning(false); setEndAt(null); setIsSession(false); setHistory(h => [{ date: new Date().toISOString(), seconds: duration * 60, scene: scene.name, done: true }, ...h]); } }; tick(); const id = window.setInterval(tick, 250); return () => clearInterval(id); }, [running, endAt, duration, scene.name]);
  useEffect(() => {
    if (sound === 'Silence' || muted) { noiseRef.current?.stop(); noiseRef.current = null; return; }
    let ctx: AudioContext;
    try {
      ctx = new AudioContext(); audioRef.current = ctx;
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * .35;
      const source = ctx.createBufferSource(); source.buffer = buffer; source.loop = true;
      const filter = ctx.createBiquadFilter(); filter.type = sound === 'Rain' ? 'highpass' : 'lowpass';
      filter.frequency.value = ({ Rain: 1100, Ocean: 260, Forest: 1400, Wind: 170, River: 680, Fireplace: 420 } as Record<string, number>)[sound] ?? 700;
      filter.Q.value = sound === 'Fireplace' ? 1.4 : .5;
      const gain = ctx.createGain(); gain.gain.value = volume / 100 * .18;
      source.connect(filter).connect(gain).connect(ctx.destination); source.start(); noiseRef.current = source;
      if (sound === 'Ocean' || sound === 'Wind') {
        const lfo = ctx.createOscillator(); const depth = ctx.createGain();
        lfo.frequency.value = sound === 'Ocean' ? .12 : .07; depth.gain.value = sound === 'Ocean' ? .08 : .035;
        lfo.connect(depth).connect(gain.gain); lfo.start();
      }
      if (sound === 'Forest') {
        [880, 1174].forEach((frequency, index) => { const bird = ctx.createOscillator(); const envelope = ctx.createGain(); bird.type = 'sine'; bird.frequency.value = frequency; envelope.gain.value = .008; bird.connect(envelope).connect(ctx.destination); bird.start(); const pulse = ctx.createOscillator(); const pulseGain = ctx.createGain(); pulse.frequency.value = .18 + index * .07; pulseGain.gain.value = .008; pulse.connect(pulseGain).connect(envelope.gain); pulse.start(); });
      }
    } catch { /* Audio is optional and browser-controlled. */ }
    return () => { try { noiseRef.current?.stop(); noiseRef.current = null; audioRef.current?.close(); } catch { /* already stopped */ } };
  }, [sound, volume, muted]);
  const start = async () => { const total = Math.max(1, Number(custom) || duration) * 60; setRemaining(total); setEndAt(Date.now() + total * 1000); setRunning(true); setIsSession(true); if (sound !== 'Silence' && audioRef.current?.state === 'suspended') await audioRef.current.resume(); };
  const pause = () => { if (endAt) setRemaining(Math.max(0, Math.ceil((endAt - Date.now()) / 1000))); setRunning(false); setEndAt(null); };
  const resume = () => { setEndAt(Date.now() + remaining * 1000); setRunning(true); };
  const stop = (done = false) => { setRunning(false); setEndAt(null); setIsSession(false); setHistory(h => [{ date: new Date().toISOString(), seconds: Math.max(0, (Math.max(1, Number(custom) || duration) * 60) - remaining), scene: scene.name, done }, ...h]); };
  const chooseDuration = (m: number) => { setDuration(m); setCustom(''); setRemaining(m * 60); };
  const fullscreen = () => { if (!document.fullscreenElement) void document.documentElement.requestFullscreen?.(); else void document.exitFullscreen?.(); };
  return <main className={isSession ? 'app session-app' : 'app'}>
    {!isSession ? <><header className="topbar"><a className="brand" href="#"><span className="brand-mark"><Leaf size={17}/></span> focuswall</a><div className="top-actions"><span className="quiet-tag"><span className="live-dot"/> A little quiet, for you</span><button className="icon-button" aria-label="Settings" onClick={() => setPanel('settings')}><Settings2 size={18}/></button></div></header>
    <section className="welcome"><div className="eyebrow"><span>YOUR SPACE TO RESET</span><i/></div><h1>Pause. Breathe. <em>Focus.</em></h1><p>A softer place to land between everything.</p></section>
    <section className="workspace"><div className="setup-column"><div className="section-heading"><div><span className="step-label">01 — SET YOUR INTENTION</span><h2>How would you like to be here?</h2></div></div><div className="mode-switch">{(['Focus','Breathe','Workplace'] as const).map(m=><button key={m} className={mode===m?'selected':''} onClick={()=>setMode(m)}>{m==='Focus'?<Leaf size={15}/>:m==='Breathe'?<Wind size={15}/>:<Clock3 size={15}/>} {m}</button>)}</div>
    <div className="section-heading wallpaper-heading"><div><span className="step-label">02 — CHOOSE YOUR VIEW</span><h2>A view that feels right.</h2></div><span className="tiny-note">{scenes.filter(s=>s.kind==='wall').length} walls · {scenes.filter(s=>s.kind==='nature').length} nature</span></div><div className="scene-grid">{scenes.map(s=><button key={s.id} className={`scene-tile ${sceneId===s.id?'active':''}`} onClick={()=>setSceneId(s.id)} aria-label={`Select ${s.name}`}><div className={`scene-art ${s.css}`}>{sceneId===s.id&&<span className="check"><Check size={13}/></span>}</div><span className="scene-name">{s.name}</span></button>)}</div>
    <div className="section-heading duration-heading"><div><span className="step-label">03 — FIND YOUR RHYTHM</span><h2>Stay for a little while.</h2></div></div><div className="duration-row">{presets.map(n=><button key={n} className={duration===n&&!custom?'duration-chip chosen':''} onClick={()=>chooseDuration(n)}>{n}<small>m</small></button>)}<label className={`custom-time ${custom?'chosen':''}`}><Plus size={14}/><input value={custom} aria-label="Custom minutes" placeholder="Custom" type="number" min="1" max="180" onChange={e=>{setCustom(e.target.value); if(Number(e.target.value)>0)setRemaining(Number(e.target.value)*60);}}/><small>min</small></label></div>
    <div className="section-heading sound-heading"><div><span className="step-label">04 — SET THE SOUND</span><h2>Quiet, or a little atmosphere.</h2></div></div><div className="sound-panel"><div className="sound-select"><AudioLines size={17}/><select value={sound} onChange={e=>setSound(e.target.value)} aria-label="Ambient sound">{sounds.map(s=><option key={s}>{s}</option>)}</select><ChevronDown size={15}/></div>{sound!=='Silence'&&<><button className="sound-icon" aria-label={muted?'Unmute':'Mute'} onClick={()=>setMuted(!muted)}>{muted?<VolumeX size={17}/>:<Volume2 size={17}/>}</button><input className="volume-range" aria-label="Volume" type="range" min="0" max="100" value={volume} onChange={e=>setVolume(Number(e.target.value))}/><span className="volume-value">{volume}%</span></>}</div>
    <button className="start-button" onClick={()=>void start()}><span><Play size={16} fill="currentColor"/></span> Begin your session <span className="button-arrow">↗</span></button><p className="privacy-note">Just you and this moment. Your sessions stay on this device.</p></div>
    <aside className="preview-column"><div className={`preview-scene ${scene.css}`}><div className="preview-overlay"><span className="preview-label">YOUR VIEW</span><span className="preview-caption">{scene.caption}</span><span className="preview-title">{scene.name}</span></div><div className="preview-footer"><span><span className="live-dot"/> A quiet moment</span><span>PREVIEW</span></div></div><div className="ritual-card"><span className="ritual-icon"><Wind size={17}/></span><div><strong>A note to yourself</strong><p>Nothing else needs your attention right now.</p></div><CircleHelp size={16} className="muted-icon"/></div><div className="daily-card"><div><span className="step-label">TODAY, SO FAR</span><strong>{Math.floor(daily/60)}<small> min</small></strong></div><div className="daily-ring"><span>{history.filter(h=>new Date(h.date).toDateString()===new Date().toDateString()&&h.done).length}</span><small>sessions</small></div></div><button className="history-link" onClick={()=>setPanel('history')}><span><Clock3 size={16}/> Your session history</span><span>↗</span></button></aside></section></> : <section className={`focus-screen ${scene.css}`} onMouseMove={()=>document.body.classList.remove('controls-hidden')}><div className="focus-top"><button className="focus-exit" onClick={()=>stop(false)}><ArrowLeft size={17}/> Leave quietly</button><button className="focus-minimal" onClick={()=>setShowTimer(!showTimer)}>{showTimer?'Hide timer':'Show timer'}</button></div>{showTimer&&<div className={`focus-clock timer-${timerPosition}`}>{fmt(remaining)}</div>}<div className="focus-center">{mode==='Breathe'&&breath?<div className={`breath-orb ${running?'breathing':''}`}><span>{running?(Math.floor(remaining/4)%2===0?'Breathe in':'Breathe out'):'Ready when you are'}</span></div>:null}<p className="focus-caption">{mode==='Breathe'?'Let your breath find its own pace.':scene.caption}</p></div><div className="focus-controls"><button aria-label="Reset" onClick={()=>{pause();setRemaining(duration*60)}}><RotateCcw size={17}/></button>{running?<button className="control-play" aria-label="Pause" onClick={pause}><Pause size={18}/></button>:<button className="control-play" aria-label="Resume" onClick={resume}><Play size={18} fill="currentColor"/></button>}<button aria-label="Fullscreen" onClick={fullscreen}><Expand size={17}/></button><button className="end-control" onClick={()=>stop(false)}>End session</button></div></section>}
    {panel&&<div className="modal-backdrop" onClick={()=>setPanel(null)}><section className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="step-label">FOCUSWALL</span><h2>{panel==='history'?'Your quiet moments':'Your preferences'}</h2></div><button className="icon-button" onClick={()=>setPanel(null)} aria-label="Close"><X size={18}/></button></div>{panel==='history'?<><div className="history-summary"><div><small>TODAY</small><strong>{Math.floor(daily/60)} min</strong></div><div><small>SESSIONS</small><strong>{history.filter(h=>new Date(h.date).toDateString()===new Date().toDateString()).length}</strong></div><div><small>ALL TIME</small><strong>{Math.floor(history.reduce((a,h)=>a+h.seconds,0)/60)} min</strong></div></div><div className="history-list">{history.length===0?<p className="empty-state">Your first quiet moment is waiting.</p>:history.map((h,i)=><div className="history-item" key={`${h.date}-${i}`}><span className="history-dot"/><div><strong>{h.scene}</strong><small>{new Date(h.date).toLocaleString([], {dateStyle:'medium',timeStyle:'short'})} · {h.done?'Completed':'Interrupted'}</small></div><b>{Math.round(h.seconds/60)} min</b><button aria-label="Delete session" onClick={()=>setHistory(v=>v.filter((_,j)=>j!==i))}><X size={14}/></button></div>)}</div>{history.length>0&&<button className="clear-button" onClick={()=>{if(confirm('Clear all session history?'))setHistory([])}}>Clear history</button>}</>:<div className="settings-list"><label>Default wall<select value={sceneId} onChange={e=>setSceneId(e.target.value)}>{scenes.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></label><label>Default duration<select value={duration} onChange={e=>chooseDuration(Number(e.target.value))}>{presets.map(p=><option value={p} key={p}>{p} minutes</option>)}</select></label><label className="toggle-row">Show timer in sessions<input type="checkbox" checked={showTimer} onChange={e=>setShowTimer(e.target.checked)}/></label><label>Timer position<select value={timerPosition} onChange={e=>setTimerPosition(e.target.value as 'top'|'left'|'right')}><option value="top">Top centre</option><option value="left">Left side</option><option value="right">Right side</option></select></label><label className="toggle-row">Breathing guidance<input type="checkbox" checked={breath} onChange={e=>setBreath(e.target.checked)}/></label><p className="settings-note">Preferences and history are stored only in this browser.</p></div>}</section></div>}
  </main>;
}
