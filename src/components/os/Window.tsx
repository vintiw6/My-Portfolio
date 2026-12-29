"use client";

import React, { useRef } from "react";
import { motion } from "framer-motion";
import { Icon, IconName } from "./Icon";
import { deskHeight, Rect, View } from "./layout";

const EASE = [0.22, 1, 0.36, 1] as const;
const MIN_W = 280;
const MIN_H = 200;

// Without an onUpdate handler, framer-motion runs opacity on the compositor and shows one
// fully opaque frame when it hands the value back at the end of a fade-out.
export const keepOnMainThread = () => {};

type Props = {
  title: string;
  icon: IconName;
  rect: Rect;
  view: View;
  z: number;
  /** Screen point the window grows out of and shrinks back into. */
  from: { x: number; y: number };
  active: boolean;
  minimized: boolean;
  maximized: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMax: () => void;
  onRect: (r: Rect) => void;
  children: React.ReactNode;
};

export function Window(p: Props) {
  const { rect, view, maximized } = p;
  const drag = useRef<{ px: number; py: number; mode: "move" | "size"; next?: Rect } | null>(null);

  const start = (e: React.PointerEvent, mode: "move" | "size") => {
    if (e.button !== 0 || maximized || (e.target as HTMLElement).closest("button")) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { px: e.clientX, py: e.clientY, mode };
  };

  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.px;
    const dy = e.clientY - d.py;
    if (!d.next && Math.hypot(dx, dy) < 4) return;
    const vh = deskHeight(view);
    d.next =
      d.mode === "move"
        ? {
            ...rect,
            x: Math.min(Math.max(rect.x + dx, 80 - rect.w), view.w - 80),
            y: Math.min(Math.max(rect.y + dy, 0), vh - 40),
          }
        : {
            ...rect,
            w: Math.min(Math.max(rect.w + dx, MIN_W), view.w - rect.x),
            h: Math.min(Math.max(rect.h + dy, MIN_H), vh - rect.y),
          };
    // Move the element directly and commit on release, so dragging never waits on React.
    const el = (e.currentTarget as HTMLElement).closest<HTMLElement>(".window")!;
    el.classList.add("window--held");
    el.style.left = `${d.next.x}px`;
    el.style.top = `${d.next.y}px`;
    el.style.width = `${d.next.w}px`;
    el.style.height = `${d.next.h}px`;
  };

  const end = (e: React.PointerEvent) => {
    const next = drag.current?.next;
    drag.current = null;
    (e.currentTarget as HTMLElement).closest(".window")?.classList.remove("window--held");
    if (next) p.onRect(next);
  };

  const box: Rect = maximized ? { x: 0, y: 0, w: view.w, h: deskHeight(view) } : rect;
  const tucked = {
    opacity: 0,
    scale: 0.08,
    x: p.from.x - (box.x + box.w / 2),
    y: p.from.y - (box.y + box.h / 2),
  };
  const dragHandlers = { onPointerMove: move, onPointerUp: end, onPointerCancel: end };

  return (
    <motion.section
      role="dialog"
      aria-label={p.title}
      className={`window ${p.active ? "window--active" : ""} ${maximized ? "window--max" : ""}`}
      style={{ left: box.x, top: box.y, width: box.w, height: box.h, zIndex: p.z }}
      initial={tucked}
      animate={
        p.minimized
          ? { ...tucked, transition: { duration: 0.32, ease: [0.5, 0, 0.2, 1] }, transitionEnd: { display: "none" } }
          : { opacity: 1, scale: 1, x: 0, y: 0, display: "flex" }
      }
      exit={{ opacity: 0, scale: 0.92, y: 10, pointerEvents: "none", transition: { duration: 0.18, ease: "easeIn" } }}
      transition={{ duration: 0.45, ease: EASE, opacity: { duration: 0.2 } }}
      onUpdate={keepOnMainThread}
      onPointerDown={p.onFocus}
    >
      <div
        className="titlebar"
        onPointerDown={(e) => start(e, "move")}
        {...dragHandlers}
        onDoubleClick={(e) => !(e.target as HTMLElement).closest("button") && p.onToggleMax()}
      >
        <Icon name={p.icon} size={16} />
        <h2 className="titlebar__title">{p.title}</h2>
        <span className="titlebar__dither" aria-hidden="true" />
        <button className="titlebar__btn" aria-label="Minimize" onClick={p.onMinimize}>
          <Glyph d="M2 7h6v2H2z" />
        </button>
        <button className="titlebar__btn" aria-label={maximized ? "Restore" : "Maximize"} onClick={p.onToggleMax}>
          <Glyph d={maximized ? "M3 1h6v6H7V3H3zM1 4h5v5H1z" : "M1 1h8v8H1zM3 4v3h4V4z"} />
        </button>
        <button className="titlebar__btn titlebar__btn--close" aria-label="Close" onClick={p.onClose}>
          <Glyph d="M1 1h2v1h1v1h2V2h1V1h2v2H8v1H7v2h1v1h1v2H7V8H6V7H4v1H3v1H1V7h1V6h1V4H2V3H1z" />
        </button>
      </div>
      <div className="window__body">{p.children}</div>
      {!maximized && (
        <div className="resize-handle" aria-hidden="true" onPointerDown={(e) => start(e, "size")} {...dragHandlers} />
      )}
    </motion.section>
  );
}

function Glyph({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 10 10" width="10" height="10" shapeRendering="crispEdges" aria-hidden="true">
      <path d={d} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

/** On phones an app is a full-screen sheet that slides up over the home screen. */
export function PhoneApp({
  title,
  icon,
  z,
  onBack,
  children,
}: {
  title: string;
  icon: IconName;
  z: number;
  onBack: () => void;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      role="dialog"
      aria-label={title}
      className="phone-app"
      style={{ zIndex: z }}
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%", transition: { duration: 0.28, ease: [0.5, 0, 0.8, 0.4] } }}
      transition={{ duration: 0.42, ease: EASE }}
    >
      <header className="phone-app__bar">
        <button className="btn" onClick={onBack}>
          ← Back
        </button>
        <Icon name={icon} size={16} />
        <h2 className="titlebar__title">{title}</h2>
      </header>
      <div className="window__body">{children}</div>
    </motion.section>
  );
}
