"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { keepOnMainThread } from "./Window";

const W = 320;
const H = 180;
const DISC_FPS = 12; // stepped on purpose, so the spin reads as pixel art
const TURN_MS = 9000;

type Scene = {
  src: string;
  /** [x, y, arm length] of each star in the artwork */
  stars: [number, number, number][];
  disc?: { x: number; y: number; r: number };
  led?: { x: number; y: number; size: number; off: string };
};

const SCENES: Scene[] = [
  {
    src: "/wallpaper-cd.png",
    stars: [[300, 30, 2], [118, 40, 2], [226, 56, 3], [70, 130, 2], [286, 150, 3]],
    disc: { x: 186, y: 100, r: 57 },
  },
  {
    src: "/wallpaper-console.png",
    stars: [[300, 26, 3], [120, 36, 2], [64, 140, 2], [286, 156, 2]],
    led: { x: 180, y: 112, size: 3, off: "#2f7a45" },
  },
  {
    src: "/wallpaper-player.png",
    stars: [[140, 24, 2], [298, 30, 3], [110, 40, 2], [60, 146, 2], [280, 158, 2]],
    disc: { x: 222, y: 80, r: 40 },
  },
];

export const WALLPAPER_COUNT = SCENES.length;

export function Wallpaper({ index, paused }: { index: number; paused: boolean }) {
  return (
    <AnimatePresence initial={false}>
      <motion.div
        key={index}
        className="wallpaper"
        onUpdate={keepOnMainThread}
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6 }}
      >
        <SceneCanvas scene={SCENES[index]} paused={paused} />
      </motion.div>
    </AnimatePresence>
  );
}

/** Two pixel layers: the artwork (spinning disc, blinking light) and the stars in front of it. */
function SceneCanvas({ scene, paused }: { scene: Scene; paused: boolean }) {
  const artRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const artEl = artRef.current!;
    const starsEl = starsRef.current!;
    const art = artEl.getContext("2d")!;
    const sky = starsEl.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const parallax = !still && window.matchMedia("(pointer: fine)").matches;

    let raf = 0;
    let discSrc: ImageData | null = null;
    let lastStep = -1;
    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };

    const spin = (angle: number) => {
      const d = scene.disc;
      if (!d || !discSrc) return;
      const size = d.r * 2 + 1;
      const out = new ImageData(new Uint8ClampedArray(discSrc.data), size, size);
      const from = new Uint32Array(discSrc.data.buffer);
      const to = new Uint32Array(out.data.buffer);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const r2 = (d.r - 0.5) ** 2;
      for (let y = -d.r; y <= d.r; y++)
        for (let x = -d.r; x <= d.r; x++) {
          if (x * x + y * y > r2) continue;
          const sx = Math.round(x * cos + y * sin) + d.r;
          const sy = Math.round(y * cos - x * sin) + d.r;
          to[(y + d.r) * size + x + d.r] = from[sy * size + sx];
        }
      art.putImageData(out, d.x - d.r, d.y - d.r);
    };

    const drawStars = (t: number) => {
      sky.clearRect(0, 0, W, H);
      sky.fillStyle = "#ffffff";
      scene.stars.forEach(([x, y, arm], i) => {
        const wave = still ? 1 : Math.sin(t / 700 + i * 1.9);
        const a = wave > 0.1 ? arm : wave > -0.6 ? arm - 1 : 0;
        sky.fillRect(x - a, y, a * 2 + 1, 1);
        sky.fillRect(x, y - a, 1, a * 2 + 1);
      });
      if (still) return;
      // slow drifting specks
      sky.fillStyle = "rgba(255,255,255,0.55)";
      for (let i = 0; i < 16; i++) {
        const x = (i * 83 + (t / 1000) * (1 + (i % 3))) % W;
        const y = (i * 47 + 200 - (t / 1000) * 0.6) % H;
        sky.fillRect(Math.floor(x), Math.floor((y + H) % H), 1, 1);
      }
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (pausedRef.current) return;
      if (parallax) {
        pos.x += (target.x - pos.x) * 0.06;
        pos.y += (target.y - pos.y) * 0.06;
        artEl.style.transform = `translate3d(${pos.x * 10}px, ${pos.y * 6}px, 0) scale(1.03)`;
        starsEl.style.transform = `translate3d(${pos.x * 22}px, ${pos.y * 14}px, 0) scale(1.05)`;
      }
      const step = Math.floor((t / 1000) * DISC_FPS);
      if (step === lastStep) return;
      lastStep = step;
      spin(((step * 1000) / DISC_FPS / TURN_MS) * Math.PI * 2);
      drawStars(t);
      if (scene.led) {
        const { x, y, size, off } = scene.led;
        art.fillStyle = t % 1600 < 1000 ? "#5aff78" : off;
        art.fillRect(x, y, size, size);
      }
    };

    const img = new Image();
    img.onload = () => {
      art.drawImage(img, 0, 0);
      if (scene.disc) {
        const { x, y, r } = scene.disc;
        discSrc = art.getImageData(x - r, y - r, r * 2 + 1, r * 2 + 1);
      }
      // Lift the stars off the artwork; an even offset keeps the dither pattern aligned.
      for (const [x, y, arm] of scene.stars) {
        const patch = art.getImageData(x - arm + 8, y - arm, arm * 2 + 1, arm * 2 + 1);
        art.putImageData(patch, x - arm, y - arm);
      }
      drawStars(0);
      if (!still) raf = requestAnimationFrame(frame);
    };
    img.src = scene.src;

    const onMove = (e: PointerEvent) => {
      target.x = 0.5 - e.clientX / window.innerWidth;
      target.y = 0.5 - e.clientY / window.innerHeight;
    };
    if (parallax) window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      img.onload = null;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [scene]);

  return (
    <>
      <canvas ref={artRef} width={W} height={H} />
      <canvas ref={starsRef} width={W} height={H} />
    </>
  );
}
