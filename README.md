# FocusWall

**Pause. Breathe. Focus.** A private, calm reset and focus space built with React, TypeScript and Vite. It is a personal support tool, not medical treatment or a substitute for professional care.

## Modes and features

- **Quick Reset:** opens a simple setup with 1/3/5/10/15/20-minute and custom durations plus the wallpaper grid; defaults to 5 minutes, Warm linen, and silence. Follows five proportional Pause, Breathe, Observe, Redirect and Return stages with rotating, non-judgmental support messages.
- **Pre-Work Reset:** choose a 1–20-minute or custom reset, view, optional task, and follow-up focus duration before beginning. Focus starts only when requested.
- **Deep Focus:** 15/25/30/45/60-minute and custom duration choices, task label, pause/resume/reset/end, timer placement and visibility, fullscreen, keyboard shortcuts, and tab-resilient timestamp countdown.
- **Breathe & Relax:** no-task breathing sessions with configurable inhale/exhale pacing, optional support messages, wall, time and sound.
- **Workplace:** a neutral, silent-by-default 1/3/5-minute reset, plain wall and optional breathing.
- **Nine CSS scenes:** plain ivory, warm linen, soft plaster, still stone, blue hour, forest, ocean, rain, and mountain. Static CSS only; video wallpapers are intentionally postponed.
- **Ambient sound:** silence, synthesized gentle rain/ocean-like texture, brown/pink noise, and wind-like noise. Web Audio starts after session interaction, supports volume/mute/play/pause, pause with the session, fades in/out, and is stopped on exit. These are synthetic sounds, not field recordings.
- **Session history:** focus and reset time are separate; records include date, planned/actual duration, result, scene and optional task. History can be filtered, deleted, cleared, or disabled. Previous FocusWall history is migrated locally where possible.
- **Preferences:** durations, wallpaper, audio, volume, breath pacing, message support/custom messages, timer, reduced motion, completion chime, and optional history. Preferences stay in browser LocalStorage.
- Warm ivory and sage visual system, keyboard operation, responsive layouts, reduced motion, and local-only privacy.

## Project structure

```text
src/
├── App.tsx                 # homepage, session flows, settings and history
├── audio.ts                # Web Audio ambience with fade and lifecycle
├── data/messages.ts        # supportive message categories
├── protocol.ts             # reset protocols and proportional stage timing
├── storage.ts              # safe defaults, local persistence and legacy migration
├── types.ts                # settings, modes, stages and history types
├── utils.ts                # existing reusable timer/stat calculations
├── utils.test.ts           # timer and session calculations
├── v2.test.ts              # stage timing, message library and storage tests
├── main.tsx
└── styles.css
```

React 18, TypeScript, Vite, CSS, LocalStorage, Web Audio API and Fullscreen API. No backend, account, tracking, advertising, AI calls, paid services, or external media requests are needed.

## Run and test

Requirements: Node.js 18+ and npm.

```sh
npm install
npm run dev
npm test
npm run build
npm run preview
```

Static deployment: run `npm run build`, then publish `dist/` to Vercel, Netlify, Cloudflare Pages, or another static host. No deployment is performed by this project.

## Keyboard shortcuts

- `Space`: pause/resume (when not editing a field or activating a button)
- `F`: toggle fullscreen
- `M`: mute/unmute
- `Escape`: exit fullscreen; otherwise reveal session controls

## Privacy and media

No data leaves the browser. Disable session history or use Settings → Clear all local app data to remove stored FocusWall preferences/history. The nine wallpaper scenes are CSS-rendered. All ambient audio is synthesized locally with Web Audio. There are no video files or remote media requests. Future real nature recordings/videos should be properly licensed, hosted locally, and credited in `MEDIA_CREDITS.md` before use.

## Future work

Local licensed nature video/audio, more accessible breathing customization, optional export/import, richer but non-pressuring summaries, and offline/PWA support may be considered later. Live video wallpapers are intentionally excluded from this release.
