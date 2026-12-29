# Rendering the room

The room is a 3D model (`scene.js`), path traced once per light. Needs Microsoft Edge, a graphics card,
and Python with `numpy` and `Pillow`. A full set took about 15 minutes on an AMD laptop GPU.

```bash
cd render
npm install
npm run bundle                      # after every change to scene.js
node render.js near-medals 0.45     # quick draft of one picture
node render.js all                  # everything
python clean.py near-medals x:1     # remove noise; repeat for each name in jobs.json
python install.py                   # copy the results into the site
```

`jobs.json` lists the pictures: size, samples (`spp`), which lights are on, and for close-ups the part of the
room they cover. Close-ups use the light levels the site settles on when an object is open, so the change
between pictures is invisible. If you change those levels in `scene.ts` or `Room.tsx`, change them here too.
