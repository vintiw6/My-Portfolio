# Vinayak Tiwari's portfolio

One live 3D landscape that passes from morning to night as you scroll.

## Run

```bash
npm install
npm run dev   # http://localhost:3000
```

## Where things live

- `src/lib/data.ts` - all content (profile, projects, skills, experience). `featured: true` puts a project in Featured work.
- `src/app/page.tsx` - the sections. `data-time` on a section sets its time of day, from 0 (morning) to 1 (night).
- `src/lib/daylight.ts` - the colours and sun position for each time of day.
- `src/components/scene/hillScene.ts` - the 3D scene: land, grass, flowers, sky, fireflies and camera.
- `src/components/scene/Landscape.tsx` - connects scrolling to the scene. Draws less on slow devices, holds still
  when reduced motion is on, and leaves a plain drawn hill if 3D is unavailable.
- `src/app/globals.css` - type, layout and colours.

The earlier pixel-art desktop version is on the `pixel-os` branch.
