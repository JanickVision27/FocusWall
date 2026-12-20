# FocusWall

**Pause. Breathe. Focus.** A private, local-first focus and reset app built with React, TypeScript and Vite. It is a personal reflection tool—not medical treatment or a promise that difficult feelings will disappear.

## Experiences

- **Wall Challenge:** its own setup and scene-only full-screen session. Choose from nine CSS wall/nature scenes and one locally bundled real plaster-wall photo, a 1–60 minute preset or validated custom duration, silence/synthesized ambience/personal audio, volume and preview. Session controls include pause, resume, reset, end, mute, timer visibility and fullscreen. The wall session shows no prompts, stages or breathing guidance.
- **Impulse Control:** a separate guided setup and session with 1/3/5/10-minute presets and custom duration, wallpaper and optional sound. An optional 0–10 check-in is not saved. During the session, the Pause/Breathe/Observe/Redirect/Return protocol scales with duration, the breathing circle and text guidance follow the configurable breathing cycle, and motivational quotes appear one at a time. Breathing and messages can be disabled independently. An optional end check-in is not saved or scored.
- **Deep Focus**, **Breathe & Relax**, and discreet **Workplace** sessions remain available.
- Timestamp-based countdown, pause/resume/reset, accessible exit, fullscreen, timer visibility and keyboard controls.
- Local-only history with separate focus/reset totals and distinct Wall Challenge / Impulse Control / Deep Focus session types.
- Warm ivory/sage design, responsive layout, reduced-motion support and optional saved preferences.

## Wallpapers and sound

The views include one locally bundled photograph of a plaster wall, nine CSS scenes (Plain ivory, Warm linen, Still stone, Blue hour, Forest hush, Open water, Rain on glass and Faraway peaks, plus a static Soft plaster fallback), and a looping local video that replaces Soft plaster. The video is bundled from `last_of_us.mp4`, plays muted, and is used in the scene picker, preview and full-screen session.

Built-in sound is generated locally with Web Audio and labeled as synthesized: silence, gentle rain, soft ocean-like ambience, brown noise, pink noise and gentle wind-like ambience. It is not recorded field audio. Wall Challenge and Impulse Control can also play a user-selected local audio file through the browser. Files are never uploaded or stored; select the file again after reloading the page. Unsupported format/playback errors are shown in the interface. Audio begins only after user interaction and stops when a session ends.

## Privacy

No login, backend, analytics, advertising or remote media requests. The wall photo is bundled with the app and served locally. Preferences and optional history stay in LocalStorage. Urge check-in ratings are transient in-memory state and are never written to session history. Disabling history stops collection; use Settings → Clear all local app data to remove FocusWall LocalStorage values.

## Project structure

```text
src/
├── App.tsx                 # experience setup, sessions, settings and history
├── audio.ts                # synthesized Web Audio ambience
├── breathing.ts            # breathing phase timing
├── data/
│   ├── messages.ts         # stage-specific supportive messages
│   ├── messageEngine.ts    # non-repeating message selection
│   └── impulseQuotes.ts    # rotating Impulse Control quotes
├── duration.ts             # safe minute-to-second conversion
├── protocol.ts             # proportional Impulse Control stages
├── storage.ts              # safe preferences and history migration
├── types.ts                # settings, sessions, stages and records
├── utils.ts                # timer and session calculations
├── utils.test.ts
└── v2.test.ts
```

## Run and verify

Requirements: Node.js 18+ and npm.

```sh
npm install
npm run dev
npm test
npm run build
npm run preview
```

Production output is the static `dist/` directory. It can be deployed to a static host such as Vercel, Netlify, or Cloudflare Pages. No deployment is performed by this project.

## Keyboard controls

- `Space`: pause/resume (except while editing a field or activating a button)
- `F`: toggle fullscreen
- `M`: mute/unmute
- `Escape`: exit fullscreen, or reveal session controls
