"use client";

import { useEffect, useRef } from "react";
import { css, daylight } from "@/lib/daylight";
import type { HillScene } from "./hillScene";

/** Sky brightness at which text switches from ink to cream. */
const DUSK = 0.64;

/** Where the page is in the day, read from the `data-time` of the sections around the middle of the screen. */
function readTime(stops: HTMLElement[]) {
  const middle = window.innerHeight / 2;
  let before = { y: -Infinity, t: 0 };
  for (const el of stops) {
    const box = el.getBoundingClientRect();
    const t = Number(el.dataset.time);
    // Each section holds its own light through its middle, and the change happens between sections.
    const hold = Math.max(0, box.height / 2 - window.innerHeight * 0.4);
    const centre = box.top + box.height / 2;
    if (middle < centre - hold) {
      if (before.y === -Infinity) return t;
      return before.t + (t - before.t) * Math.max(0, (middle - before.y) / (centre - hold - before.y));
    }
    before = { y: centre + hold, t };
  }
  return before.t;
}

/**
 * The scenery behind the whole page. A plain drawn hill is in the HTML from the start;
 * the 3D scene loads afterwards and fades in over it. If 3D is unavailable the drawing stays.
 */
export function Landscape() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const root = document.documentElement;
    const stops = [...document.querySelectorAll<HTMLElement>("[data-time]")];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0 }, look = { x: 0, y: 0 };

    let scene: HillScene | null = null;
    let stopped = false;
    let frame = 0;
    let last = 0;
    let clock = 40; // seconds of weather, starting where the clouds sit well
    let arrived = 0;
    let day = readTime(stops);
    let painted = -1;
    let slow = 0, counted = 0, spent = 0;
    let before = Infinity; // average frame time before the scene was last lightened

    const paint = () => {
      if (Math.abs(day - painted) < 0.0005) return;
      painted = day;
      const c = daylight(day);
      root.style.setProperty("--sky-top", css(c.top));
      root.style.setProperty("--sky-low", css(c.low));
      root.style.setProperty("--hill-lit", css(c.lit));
      root.style.setProperty("--hill-deep", css(c.deep));
      root.dataset.tone = day > DUSK ? "dark" : "light";
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const gap = last ? now - last : 16;
      last = now;
      const dt = Math.min(gap, 100) / 1000;
      const goal = readTime(stops);

      if (still.matches) {
        // No drifting or camera movement: redraw only when scrolling changes the light.
        if (Math.abs(goal - painted) < 0.0005 && arrived === 1) return;
        day = goal;
        paint();
        if (scene) {
          arrived = 1;
          scene.render(day, clock, 1, { x: 0, y: 0 });
        }
        return;
      }

      day += (goal - day) * (1 - Math.exp(-dt * 3.2));
      paint();
      if (!scene) return;

      clock += dt;
      arrived = Math.min(1, arrived + dt / 3.2);
      const ease = 1 - Math.exp(-dt * 2);
      look.x += (pointer.x - look.x) * ease;
      look.y += (pointer.y - look.y) * ease;
      scene.render(day, clock, 1 - (1 - arrived) ** 3, look);

      // If frames keep arriving late, draw less. Stop once that no longer helps:
      // then something other than the scene is holding the browser up.
      if (arrived === 1 && gap < 250 && before > 0) {
        counted++;
        spent += gap;
        if (gap > 24) slow++;
        if (counted === 60) {
          const average = spent / counted;
          if (slow > 30) before = average < before * 0.9 && scene.lighten() ? average : 0;
          counted = slow = spent = 0;
        }
      }
    };

    const resize = () => {
      scene?.resize(canvas.clientWidth, canvas.clientHeight);
      if (still.matches) painted = -1;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const wake = () => { last = 0; };
    const lost = (e: Event) => {
      e.preventDefault();
      scene = null;
      delete canvas.dataset.ready;
    };

    frame = requestAnimationFrame(tick);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", wake);
    canvas.addEventListener("webglcontextlost", lost);

    let made: HillScene | null = null;
    import("./hillScene")
      .then(({ createHillScene }) => {
        if (stopped) return;
        made = scene = createHillScene(canvas, window.innerWidth < 768);
        resize();
        painted = -1;
        canvas.dataset.ready = "";
      })
      .catch(() => { /* No WebGL: the drawn hill stays. */ });

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("webglcontextlost", lost);
      made?.dispose();
    };
  }, []);

  return (
    <div className="landscape" aria-hidden="true">
      <svg viewBox="0 0 1200 600" preserveAspectRatio="none">
        <path className="landscape__far" d="M0 250 C200 140 420 150 640 230 S1010 200 1200 170 V600 H0Z" />
        <path className="landscape__near" d="M0 390 C300 330 560 420 820 390 S1100 350 1200 370 V600 H0Z" />
      </svg>
      <canvas ref={canvasRef} />
    </div>
  );
}
