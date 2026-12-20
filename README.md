# FocusWall

**Pause. Breathe. Focus.** A quiet, local-first focus space built with React, TypeScript and Vite. No account, trackers, advertisements, backend, or external media requests are required.

## Features

- Focus, Breathe, and Workplace setup modes
- Nine selectable scenes, including a plain ivory wall and gently animated CSS nature-inspired scenes (forest, ocean, rain and mountain)
- Timestamp-based countdown with start, pause, resume, reset, fullscreen, and end controls
- Optional timer visibility and configurable timer placement (top, left side, or right side), guided breathing animation, duration presets, and custom minutes
- Independent ambient sound selector, mute and volume controls. Browser-generated soft noise avoids remote audio dependencies
- Local preferences and session history, daily totals, history deletion and clear-with-confirmation
- Responsive layout, keyboard-operable native controls, descriptive labels, reduced-motion styling

## Stack and architecture

React 18, TypeScript, Vite, CSS, LocalStorage, Web Audio API, and Fullscreen API. `src/App.tsx` contains the application composition and state; `src/utils.ts` isolates time and session calculations. `public/` is the home for locally licensed media when introduced. The app has no backend dependency; a future API/storage adapter can be introduced without changing its static deployment model.

## Structure

```text
focuswall/
├── public/                 # locally licensed static assets (none required currently)
├── src/
│   ├── App.tsx             # setup, session, history and preferences
│   ├── main.tsx            # React entry point
│   ├── styles.css          # design system and responsive styles
│   ├── utils.ts            # reusable timestamp and session calculations
│   └── utils.test.ts       # automated calculation tests
├── index.html
├── vite.config.ts
└── package.json
```

## Run locally

Requirements: Node.js 18+ and npm.

```sh
npm install
npm run dev
```

Open the local URL shown by Vite. Production output and verification:

```sh
npm test
npm run build
npm run preview
```

The static `dist/` directory can be deployed on Vercel, Netlify, Cloudflare Pages, or any static host. Build command: `npm run build`; output directory: `dist`. No public deployment is performed by this project.

## Media management and credits

The current scenes use CSS gradients, grain, and layered shapes as intentional fallback artwork. There are no remote video URLs, external audio files, or media licensing claims. Audio ambience is synthesized locally through Web Audio with different noise filters and gentle modulation for rain, ocean, forest, wind, river, and fireplace; playback only starts after user selection. The sounds are generated tone/noise textures, not recorded field audio. Real nature video/audio can be added as locally hosted, properly licensed files under `public/`; document the exact source and license in `MEDIA_CREDITS.md` before adding. Current app does not download media at startup.

## Privacy

Preferences and history are stored in browser LocalStorage. Clearing site data clears them. Invalid JSON is handled with defaults. No analytics or account services are included.

## Future extensions

Consider locally licensed video/audio catalogues with fallback handling, richer daily/weekly charts and streaks, uploads, optional sound mixing, PWA support, and API adapters for a future Spring Boot/PostgreSQL service. Those are intentionally not bundled in this lightweight initial build.
