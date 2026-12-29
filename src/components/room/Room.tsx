"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { experience, profile, projects, type Project } from "@/lib/data";
import { ASPECT, LIGHTS, boxes, createRoom, lampY, screen, type Room as Scene, type Spot } from "./scene";
import { Computer } from "./Computer";

const byObject = (name: Project["object"]) => projects.find((p) => p.object === name)!;

type Thing = {
  spot: Spot;
  label: string;
  /** How close the camera goes, and which side the text sits on. */
  zoom: number;
  side: "left" | "right";
  project?: Project;
};

const THINGS: Thing[] = [
  { spot: "news", label: byObject("news").title, zoom: 2.1, side: "right", project: byObject("news") },
  { spot: "charts", label: byObject("charts").title, zoom: 2.2, side: "right", project: byObject("charts") },
  { spot: "crt", label: "About me and more projects", zoom: 0, side: "right" },
  { spot: "medals", label: "Experience", zoom: 3, side: "left" },
  { spot: "ball", label: byObject("ball").title, zoom: 2.6, side: "left", project: byObject("ball") },
];

const centre = (spot: Spot) => {
  const [l, t, r, b] = boxes[spot];
  return [(l + r) / 2, (t + b) / 2] as const;
};
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function Room() {
  const stage = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useRef<HTMLImageElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const spots = useRef<(HTMLButtonElement | null)[]>([]);
  const back = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const [open, setOpen] = useState<Spot | null>(null);
  const [hover, setHover] = useState<Spot | null>(null);
  // The drawing loop reads these without restarting.
  const now = useRef<{ open: Spot | null; hover: Spot | null }>({ open: null, hover: null });
  useEffect(() => { now.current = { open, hover }; }, [open, hover]);

  const enter = (spot: Spot, from: HTMLElement) => {
    opener.current = from;
    setHover(null);
    setOpen(spot);
  };
  const leave = useCallback(() => setOpen(null), []);

  useEffect(() => {
    if (open) back.current?.focus({ preventScroll: true });
    else opener.current?.focus({ preventScroll: true });
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") leave(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, leave]);

  useEffect(() => {
    const view = stage.current!, cv = canvas.current!, img = still.current!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const crt = document.createElement("canvas");
    crt.width = 640;
    crt.height = 480;
    const ink = crt.getContext("2d")!;
    const font = getComputedStyle(document.documentElement).getPropertyValue("--font-vt323") || "monospace";

    let scene: Scene | null = null;
    let raf = 0, last = 0, start = 0, stopped = false;
    let camera: [number, number, number] = [0.5, 0.5, 1.03];
    let pan = 0.5; // on tall screens, which part of the room is in view
    let mouse = { x: 0.5, y: 0.5 };
    let drag: { x: number; pan: number } | null = null;
    let explored = false; // until the first swipe, a tall view drifts to show there is more room
    let swiped = false;
    let flicker = 0, atLamp = false;
    let near = 0, shown: Spot | null = null, typed = "";
    const power = LIGHTS.map(() => 0);

    const type = (t: number) => {
      const count = calm.matches ? 6 : clamp(Math.floor((t - 2.2) * 5), 0, 6);
      const text = "hello.".slice(0, count) + (calm.matches || t % 1.1 < 0.6 ? "_" : " ");
      if (text === typed) return;
      typed = text;
      ink.fillStyle = "#02080b";
      ink.fillRect(0, 0, 640, 480);
      ink.fillStyle = "#bfeaff";
      ink.textAlign = "left";
      ink.font = `132px ${font}`;
      ink.fillText(text, 640 / 2 - ink.measureText("hello._").width / 2, 230);
      ink.textAlign = "center";
      ink.font = `52px ${font}`;
      if (count === 6) ink.fillText("click to start", 320, 330);
      scene?.updateScreen();
    };

    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick);
      const dt = last ? Math.min(0.05, (ms - last) / 1000) : 0.016;
      last = ms;
      start ||= ms;
      const quiet = calm.matches;
      const t = quiet ? 9 : (ms - start) / 1000;
      const { open, hover } = now.current;
      const W = view.clientWidth, H = view.clientHeight;
      const aspect = W / H;
      const tall = aspect < 1;
      const span: [number, number] = aspect > ASPECT ? [1, ASPECT / aspect] : [aspect / ASPECT, 1];

      // Where the camera wants to be.
      let goal: [number, number, number] = tall
        ? [pan, 0.5, 1]
        : [0.5 + (mouse.x - 0.5) * 0.018, 0.5 + (mouse.y - 0.5) * 0.014, 1.03];
      if (tall && !explored && !quiet && t > 3) goal[0] = 0.5 + 0.24 * Math.sin((t - 3) * 0.35);
      if (tall && hover) goal[0] = centre(hover)[0]; // reached with the keyboard
      const thing = open && THINGS.find((o) => o.spot === open);
      if (thing) {
        const [x, y] = centre(thing.spot);
        if (thing.spot === "crt") {
          const fill = Math.max(span[0] / (screen[2] - screen[0]), span[1] / (screen[3] - screen[1])) * 1.05;
          goal = [(screen[0] + screen[2]) / 2, (screen[1] + screen[3]) / 2, fill];
        } else if (tall) {
          const zoom = clamp((span[0] * 0.86) / (boxes[thing.spot][2] - boxes[thing.spot][0]), 1, 2.4);
          goal = [x, y + (0.2 * span[1]) / zoom, zoom];
        } else {
          const shift = thing.side === "right" ? 0.2 : -0.2;
          goal = [x + (shift * span[0]) / thing.zoom + (mouse.x - 0.5) * 0.006, y, thing.zoom];
        }
      }
      // A tall screen may look past the floor, so the object sits above its text.
      const hx = span[0] / 2 / goal[2], hy = span[1] / 2 / goal[2];
      goal[0] = clamp(goal[0], hx, 1 - hx);
      goal[1] = clamp(goal[1], hy, tall && open ? 1.5 : 1 - hy);
      const ease = quiet ? 1 : 1 - Math.exp(-dt * 2.8);
      camera = [
        camera[0] + (goal[0] - camera[0]) * ease,
        camera[1] + (goal[1] - camera[1]) * ease,
        camera[2] * (goal[2] / camera[2]) ** ease,
      ];

      // The cursor's place in the room.
      const mx = camera[0] + ((mouse.x - 0.5) * span[0]) / camera[2];
      const my = camera[1] + ((mouse.y - 0.5) * span[1]) / camera[2];

      // The lamp stutters when it first comes on, and whenever the cursor brushes past it.
      const lampGap = Math.hypot((mx - 0.5) * ASPECT, my - lampY);
      if (lampGap < 0.12 && !atLamp && !open) { flicker = 1; atLamp = true; }
      if (lampGap > 0.2) atLamp = false;
      flicker = Math.max(0, flicker - dt * 1.1);
      const starting = t < 0.5 ? 0 : t < 1.9 ? (Math.sin(t * 37) * Math.sin(t * 23) > 0.1 ? 1 : 0.12) : 1;
      const stutter = Math.sin(t * 61) * Math.sin(t * 41) > -0.1 ? 0.85 : 0;
      const lamp = quiet ? 1 : starting * (1 - flicker * stutter) * (0.985 + 0.015 * Math.sin(t * 50));

      const focus = open ?? hover;
      const object = focus && focus !== "crt" ? focus : null;
      LIGHTS.forEach((name, i) => {
        let want: number;
        if (name === "lamp") want = object ? 0.2 : focus ? 0.45 : 0.8;
        else if (name === "crt") want = t > 1.2 ? (object ? 0.45 : 1) : 0;
        else if (focus) want = name === focus ? 1 : open ? 0 : 0.02;
        else {
          const [x, y] = centre(name);
          want = (name === "medals" ? 0.24 : 0.12) + (tall ? 0.3 : 0.4 * Math.max(0, 1 - Math.hypot((mx - x) * ASPECT, my - y) / 0.42));
        }
        power[i] += (want - power[i]) * (quiet ? 1 : 1 - Math.exp(-dt * 4.5));
      });

      // Bring in the detailed picture while the camera travels.
      if (scene) {
        if (open && open !== shown && near < 0.02 && scene.ready(open)) { scene.show(open); shown = open; }
        const want = open && open === shown ? clamp((camera[2] - 1.2) / 0.7, 0, 1) : 0;
        near += (want - near) * (quiet ? 1 : 1 - Math.exp(-dt * 6));
        if (!open && near < 0.02) shown = null;

        const ratio = Math.min(window.devicePixelRatio, 2);
        const w = Math.round(W * ratio), h = Math.round(H * ratio);
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
        type(t);
        scene.draw({
          camera, span, near, time: t,
          power: power.map((p, i) => (i ? p : p * lamp)),
          fade: quiet ? 1 : Math.min(1, t / 1.2),
        });
      } else {
        // Without WebGL the still picture moves with the camera instead.
        const w = (W / span[0]) * camera[2], h = (H / span[1]) * camera[2];
        img.style.cssText = `width:${w}px;height:${h}px;transform:translate(${W / 2 - camera[0] * w}px,${H / 2 - camera[1] * h}px)`;
      }

      const place = (x: number, y: number) => [
        (((x - camera[0]) * camera[2]) / span[0] + 0.5) * W,
        (((y - camera[1]) * camera[2]) / span[1] + 0.5) * H,
      ];
      THINGS.forEach((o, i) => {
        const [l, top, r, b] = boxes[o.spot];
        const from = place(l, top), to = place(r, b);
        const el = spots.current[i];
        if (el) {
          el.style.transform = `translate(${from[0]}px,${from[1]}px)`;
          el.style.width = `${to[0] - from[0]}px`;
          el.style.height = `${to[1] - from[1]}px`;
        }
        if (o.spot === hover && tag.current) {
          const width = tag.current.offsetWidth;
          const x = clamp((from[0] + to[0] - width) / 2, 16, W - width - 16);
          tag.current.style.transform = `translate(${x}px,${Math.max(12, from[1] - 38)}px)`;
        }
      });
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") mouse = { x: e.clientX / view.clientWidth, y: e.clientY / view.clientHeight };
      if (drag) {
        if (Math.abs(e.clientX - drag.x) > 8) swiped = explored = true;
        const visible = view.clientWidth / view.clientHeight / ASPECT;
        pan = clamp(drag.pan - ((e.clientX - drag.x) / view.clientWidth) * visible, visible / 2, 1 - visible / 2);
      }
    };
    const down = (e: PointerEvent) => {
      if (!now.current.open && view.clientWidth < view.clientHeight) {
        pan = camera[0];
        drag = { x: e.clientX, pan };
        swiped = false;
      }
    };
    // Letting go after a swipe should not open what is under the finger.
    const click = (e: MouseEvent) => {
      if (!swiped) return;
      e.stopPropagation();
      e.preventDefault();
      swiped = false;
    };
    const up = () => {
      drag = null;
      window.setTimeout(() => { swiped = false; });
    };
    const awake = () => { last = 0; };
    const lost = () => { scene = null; delete view.dataset.lit; };

    view.addEventListener("pointermove", move);
    view.addEventListener("pointerdown", down);
    view.addEventListener("click", click, true);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    document.addEventListener("visibilitychange", awake);
    cv.addEventListener("webglcontextlost", lost);
    raf = requestAnimationFrame(tick);

    document.fonts.load(`40px ${font}`)
      .catch(() => undefined)
      .then(() => createRoom(cv, crt))
      .then((made) => {
        if (stopped) return;
        scene = made;
        start = last = 0;
        view.dataset.lit = "";
        // Fetch the close-ups once the room itself is up.
        window.setTimeout(() => { if (!stopped) THINGS.forEach((o) => made.prepare(o.spot)); }, 1200);
      })
      .catch(() => { /* No WebGL: the still picture stays. */ });

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      view.removeEventListener("pointermove", move);
      view.removeEventListener("pointerdown", down);
      view.removeEventListener("click", click, true);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      document.removeEventListener("visibilitychange", awake);
      cv.removeEventListener("webglcontextlost", lost);
    };
  }, []);

  const thing = THINGS.find((o) => o.spot === open);
  return (
    <main ref={stage} className="room" data-open={open ?? undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={still} className="room__still" src="/room/still.webp" alt="" />
      <canvas ref={canvas} className="room__canvas" aria-hidden="true" />

      <header className="room__head" inert={!!open}>
        <div>
          <h1>{profile.name}</h1>
          <p>{profile.role}</p>
        </div>
        <nav aria-label="Links">
          <a href={profile.resume} target="_blank" rel="noreferrer">Resume</a>
          <a href={`mailto:${profile.email}`}>Contact</a>
        </nav>
      </header>

      <div inert={!!open}>
        {THINGS.map((o, i) => (
          <button
            key={o.spot}
            ref={(el) => { spots.current[i] = el; }}
            className="spot"
            onPointerEnter={(e) => { if (e.pointerType === "mouse") setHover(o.spot); }}
            onPointerLeave={() => setHover(null)}
            onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setHover(o.spot); }}
            onBlur={() => setHover(null)}
            onClick={(e) => enter(o.spot, e.currentTarget)}
          >
            <span>{o.label}</span>
          </button>
        ))}
      </div>
      <div ref={tag} className="room__tag" data-on={hover ? "" : undefined} aria-hidden="true">
        {THINGS.find((o) => o.spot === hover)?.label}
      </div>

      {THINGS.filter((o) => o.spot !== "crt").map((o) => (
        <section key={o.spot} className={`story story--${o.side}`} data-on={o === thing ? "" : undefined} inert={o !== thing}>
          <h2>{o.label}</h2>
          {o.project ? (
            <>
              <p>{o.project.description}</p>
              <p className="story__tools">{o.project.tags.join(", ")}</p>
              <div className="story__links">
                {o.project.demo && <a href={o.project.demo} target="_blank" rel="noreferrer">Try it live</a>}
                {o.project.writeup && <a href={o.project.writeup} target="_blank" rel="noreferrer">Read the write-up</a>}
                <a href={o.project.github} target="_blank" rel="noreferrer">Code</a>
              </div>
            </>
          ) : (
            <ol>
              {experience.map((job) => (
                <li key={job.org}>
                  <h3>{job.role}</h3>
                  <p>{job.org}</p>
                  <p className="story__tools">{job.period}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      ))}
      <Computer on={open === "crt"} />
      <button ref={back} className="room__back" onClick={leave} inert={!open}>Back to the room</button>
    </main>
  );
}
