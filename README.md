# System 26

Vinayak Tiwari's portfolio, built as its own small pixel-art operating system: a tiled
workspace on large screens and a retro home screen on phones.

## Run

```bash
npm install
npm run dev   # http://localhost:3000
```

## Where things live

- `src/lib/data.ts` - all content (profile, projects, skills, experience). Edit this to update the site.
- `src/components/os/layout.ts` - how windows are arranged on each screen size, and where the phone layout starts.
- `src/components/os/apps.tsx` - app registry: titles, icons, sizes, and which windows open on arrival.
- `src/components/os/` - the OS itself: `Desktop` (window manager), `Window`, `Bar`, `SystemMenu`, `PhoneHome`, `BootScreen`, `Screensaver`, `Wallpaper`.
- `src/components/os/Icon.tsx` - 16x16 pixel icons, drawn as text grids.
- `src/components/apps/` - one component per app.
- `src/lib/sound.ts` - synthesised UI sounds, off by default (System 26 menu).
- `src/app/globals.css` - colours, type and all styling. Sizes are in rem and the root size grows with the screen.
- `public/wallpaper-*.png` - wallpaper art; `Wallpaper.tsx` lists where each one's stars and disc are.

The boot screen shows once per browser session; Shut down in the System 26 menu replays it.
The screensaver starts after 90 seconds idle, or from the menu.
