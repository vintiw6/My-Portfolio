"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { keepOnMainThread } from "./Window";

const IDLE_MS = 90_000;
const ACTIVITY = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"] as const;
const COLORS = ["#ffd23f", "#5aff78", "#6db0ff", "#ff7db3", "#ffffff"];

export const SCREENSAVER_EVENT = "vos-screensaver";

/** Calls `onIdle` after a while without input, or at once when the terminal asks for it. */
export function useIdle(enabled: boolean, onIdle: () => void) {
  useEffect(() => {
    if (!enabled) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = 0;
    const reset = () => {
      window.clearTimeout(timer);
      if (!calm) timer = window.setTimeout(() => (document.hidden ? reset() : onIdle()), IDLE_MS);
    };
    reset();
    ACTIVITY.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    window.addEventListener(SCREENSAVER_EVENT, onIdle);
    return () => {
      window.clearTimeout(timer);
      ACTIVITY.forEach((e) => window.removeEventListener(e, reset));
      window.removeEventListener(SCREENSAVER_EVENT, onIdle);
    };
  }, [enabled, onIdle]);
}

export function Screensaver({ onDone }: { onDone: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const logo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const shownAt = performance.now();
    const wake = (e: Event) => {
      if (e.type === "keydown") {
        e.preventDefault();
        e.stopPropagation();
      }
      // Ignore the tail of the movement or key press that opened it.
      if (performance.now() - shownAt > 500) onDone();
    };
    ACTIVITY.forEach((e) => window.addEventListener(e, wake, true));
    return () => ACTIVITY.forEach((e) => window.removeEventListener(e, wake, true));
  }, [onDone]);

  useEffect(() => {
    const c = canvas.current!;
    const box = logo.current!;
    const g = c.getContext("2d")!;
    c.width = Math.ceil(window.innerWidth / 4);
    c.height = Math.ceil(window.innerHeight / 4);
    const stars = Array.from({ length: 140 }, () => ({
      x: Math.random() * 2 - 1,
      y: Math.random() * 2 - 1,
      z: Math.random(),
    }));
    let x = 60;
    let y = 60;
    let vx = 90;
    let vy = 70;
    let color = 0;
    let last = performance.now();
    let raf = 0;

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;

      g.fillStyle = "#000000";
      g.fillRect(0, 0, c.width, c.height);
      for (const s of stars) {
        s.z -= dt * 0.28;
        if (s.z <= 0.03) {
          s.x = Math.random() * 2 - 1;
          s.y = Math.random() * 2 - 1;
          s.z = 1;
        }
        const px = c.width / 2 + (s.x / s.z) * c.width * 0.35;
        const py = c.height / 2 + (s.y / s.z) * c.height * 0.35;
        const size = s.z < 0.3 ? 2 : 1;
        g.fillStyle = `rgba(255,255,255,${Math.min(1, 1.15 - s.z)})`;
        g.fillRect(Math.floor(px), Math.floor(py), size, size);
      }

      const maxX = window.innerWidth - box.offsetWidth;
      const maxY = window.innerHeight - box.offsetHeight;
      x += vx * dt;
      y += vy * dt;
      let bounced = false;
      if (x <= 0 || x >= maxX) {
        vx = x <= 0 ? Math.abs(vx) : -Math.abs(vx);
        bounced = true;
      }
      if (y <= 0 || y >= maxY) {
        vy = y <= 0 ? Math.abs(vy) : -Math.abs(vy);
        bounced = true;
      }
      if (bounced) color = (color + 1) % COLORS.length;
      box.style.color = COLORS[color];
      box.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <motion.div
      className="screensaver"
      onUpdate={keepOnMainThread}
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, pointerEvents: "none" }}
      transition={{ duration: 0.5 }}
    >
      <canvas ref={canvas} />
      <div ref={logo} className="screensaver__logo pixel">
        System 26
      </div>
    </motion.div>
  );
}
