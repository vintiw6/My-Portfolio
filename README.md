# Vinayak Tiwari's portfolio

A dark study at night. The objects in the room are the projects, and the light follows the cursor.

## Run

```bash
npm install
npm run dev   # http://localhost:3000
```

## Where things live

- `src/lib/data.ts` - all content. `object` on a project ties it to something in the room; the rest are listed on the computer.
- `src/components/room/Room.tsx` - the objects, camera, lights and text.
- `src/components/room/Computer.tsx` - what the computer shows: about, more projects, skills, contact.
- `src/components/room/scene.ts` - the WebGL shader that layers the lights.
- `src/components/room/layout.json` - where each object sits in the picture. It must match the renders.
- `public/room/` - the renders: one image per light, a `near-` close-up per object, and `still.webp`,
  which shows while loading or when WebGL is unavailable.
- `render/` - the 3D model of the room and the scripts that make those images.

## Changing the room

See `render/README.md`. Text on the medal plaques is part of the render, so it needs a new render to change.

Earlier versions are on the `pixel-os` and `living-hill` branches.
