"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { play } from "@/lib/sound";
import { APPS, AppId, START_APPS } from "./apps";
import { Bar } from "./Bar";
import { BootScreen } from "./BootScreen";
import { clampRect, deskHeight, PHONE_QUERY, Rect, Tile, tileRect, useView, View } from "./layout";
import { PhoneHome } from "./PhoneHome";
import { Screensaver, useIdle } from "./Screensaver";
import { SystemMenu } from "./SystemMenu";
import { Wallpaper, WALLPAPER_COUNT } from "./Wallpaper";
import { PhoneApp, Window } from "./Window";

const BOOT_KEY = "vos-booted";
const isPhone = () => window.matchMedia(PHONE_QUERY).matches;

type Win = {
  id: AppId;
  z: number;
  /** Follows the layout for this screen until the visitor moves the window. */
  tile: Tile | null;
  /** Where it floats once it has no tile. */
  rect: Rect | null;
  /** How many windows were open before it, to cascade floating ones. */
  nth: number;
  minimized: boolean;
  maximized: boolean;
  from: { x: number; y: number };
};

function hasBooted() {
  try {
    return sessionStorage.getItem(BOOT_KEY) === "1";
  } catch {
    return false;
  }
}

/** Middle of the matching element, or the bottom of the screen when there is none. */
function centerOf(selector: string) {
  const r = document.querySelector(selector)?.getBoundingClientRect();
  return r && r.width
    ? { x: r.x + r.width / 2, y: r.y + r.height / 2 }
    : { x: window.innerWidth / 2, y: window.innerHeight };
}

function createWin(id: AppId, nth: number, z: number): Win {
  return {
    id,
    z,
    nth,
    tile: APPS[id].tile ?? null,
    rect: null,
    minimized: false,
    maximized: false,
    from: centerOf(`[data-task="${id}"]`),
  };
}

/** The opening layout, with the main window in front. */
const startWins = () => START_APPS.map((id, i) => createWin(id, i, START_APPS.length - i));

function rectOf(w: Win, v: View): Rect {
  if (w.tile) return tileRect(w.tile, v);
  if (w.rect) return clampRect(w.rect, v);
  const def = APPS[w.id];
  const width = Math.min(def.w * v.rem, v.w - 48);
  const height = Math.min(def.h * v.rem, deskHeight(v) - 32);
  const step = ((w.nth % 4) - 1) * 1.75 * v.rem;
  return clampRect(
    {
      x: Math.round(Math.max(16, (v.w - width) / 2 + step)),
      y: Math.round(Math.max(16, Math.min((deskHeight(v) - height) / 2 + step, deskHeight(v) - height - 16))),
      w: Math.round(width),
      h: Math.round(height),
    },
    v
  );
}

/** The desktop depends on the screen, so the server renders an empty boot screen. */
export function Desktop() {
  const view = useView();
  return view ? <DesktopShell view={view} /> : <div className="boot" />;
}

function DesktopShell({ view }: { view: View }) {
  const [booted, setBooted] = useState(hasBooted);
  const [restarted, setRestarted] = useState(false);
  const [arriving, setArriving] = useState(false);
  const [wins, setWins] = useState<Win[]>(() => (hasBooted() && !isPhone() ? startWins() : []));
  const [menuOpen, setMenuOpen] = useState(false);
  const [saver, setSaver] = useState(false);
  const [gliding, setGliding] = useState(false);
  const [wp, setWp] = useState(() => Math.floor(Math.random() * WALLPAPER_COUNT));
  const zTop = useRef(10);

  const patch = (id: AppId, p: Partial<Win>) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, ...p } : w)));

  const openApp = useCallback((id: AppId) => {
    const z = ++zTop.current;
    play("open");
    setMenuOpen(false);
    // Lets the phone's own back button or gesture close the app.
    if (isPhone()) window.history.pushState(window.history.state, "");
    setWins((ws) =>
      ws.some((w) => w.id === id)
        ? ws.map((w) => (w.id === id ? { ...w, minimized: false, z } : w))
        : [...ws, createWin(id, ws.length, z)]
    );
  }, []);

  const close = (id: AppId) => {
    play("close");
    if (view.phone) window.history.back();
    else setWins((ws) => ws.filter((w) => w.id !== id));
  };

  useEffect(() => {
    const onBack = () => {
      if (isPhone()) setWins((ws) => ws.filter((w) => w.z !== Math.max(...ws.map((x) => x.z))));
    };
    // Crossing between phone and desktop starts from that layout's opening state.
    const mq = window.matchMedia(PHONE_QUERY);
    const onChange = () => setWins(mq.matches ? [] : startWins());
    window.addEventListener("popstate", onBack);
    mq.addEventListener("change", onChange);
    return () => {
      window.removeEventListener("popstate", onBack);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  /** Animates the next change of size or place. */
  const glide = () => {
    setGliding(true);
    window.setTimeout(() => setGliding(false), 450);
  };
  const toggleMax = (w: Win) => {
    glide();
    patch(w.id, { maximized: !w.maximized, z: ++zTop.current });
  };
  const minimize = (id: AppId) => {
    play("minimize");
    patch(id, { minimized: true, from: centerOf(`[data-task="${id}"]`) });
  };
  const tidy = () => {
    play("restore");
    glide();
    setWins((ws) => {
      const kept = START_APPS.map((id, i) => {
        const w = ws.find((x) => x.id === id) ?? createWin(id, i, 0);
        return { ...w, tile: APPS[id].tile!, maximized: false, minimized: false, z: ++zTop.current };
      });
      return ws.filter((w) => !w.tile && !START_APPS.includes(w.id)).map((w) => ({ ...w, minimized: true })).concat(kept);
    });
  };

  const visible = wins.filter((w) => !w.minimized);
  const activeId = visible.length ? visible.reduce((a, b) => (a.z > b.z ? a : b)).id : null;

  const onBarApp = (id: AppId) => {
    const w = wins.find((x) => x.id === id);
    if (w && !w.minimized && id === activeId) return minimize(id);
    if (!w || w.minimized) return openApp(id);
    patch(id, { z: ++zTop.current });
  };

  const finishBoot = useCallback(() => {
    try {
      sessionStorage.setItem(BOOT_KEY, "1");
    } catch {}
    play("startup");
    setArriving(true);
    setBooted(true);
  }, []);

  // After a boot the windows fly into place one by one.
  useEffect(() => {
    if (!arriving || isPhone()) return;
    const timers = startWins().map((w, i) =>
      setTimeout(() => setWins((ws) => (ws.some((x) => x.id === w.id) ? ws : [...ws, createWin(w.id, i, w.z)])), 500 + i * 140)
    );
    return () => timers.forEach(clearTimeout);
  }, [arriving]);

  const shutdown = () => {
    setWins([]);
    setArriving(false);
    setRestarted(true);
    try {
      sessionStorage.removeItem(BOOT_KEY);
    } catch {}
    setBooted(false);
  };

  const sleep = useCallback(() => setSaver(true), []);
  const wake = useCallback(() => setSaver(false), []);
  useIdle(booted && !saver, sleep);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const toggleMenu = () => setMenuOpen((o) => !o);

  const covered = view.phone ? wins.length > 0 : visible.some((w) => w.maximized);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`desktop ${gliding ? "desktop--gliding" : ""} ${!booted ? "desktop--waiting" : arriving ? "desktop--arriving" : ""}`}
        onClickCapture={(e) => (e.target as HTMLElement).closest("button, a") && play("click")}
      >
        <Wallpaper index={wp} paused={!booted || saver || covered} />
        {view.phone && <PhoneHome onOpen={openApp} onMenu={toggleMenu} menuOpen={menuOpen} />}

        <AnimatePresence>
          {wins.map((w) => {
            const { Component, title, icon } = APPS[w.id];
            const active = w.id === activeId;
            const content = <Component open={openApp} close={() => close(w.id)} active={active} />;
            return view.phone ? (
              <PhoneApp key={`phone-${w.id}`} title={title} icon={icon} z={w.z} onBack={() => close(w.id)}>
                {content}
              </PhoneApp>
            ) : (
              <Window
                key={w.id}
                title={title}
                icon={icon}
                view={view}
                rect={rectOf(w, view)}
                z={w.z}
                from={w.from}
                active={active}
                minimized={w.minimized}
                maximized={w.maximized}
                onFocus={() => !active && patch(w.id, { z: ++zTop.current })}
                onClose={() => close(w.id)}
                onMinimize={() => minimize(w.id)}
                onToggleMax={() => toggleMax(w)}
                onRect={(rect) => patch(w.id, { rect, tile: null })}
              >
                {content}
              </Window>
            );
          })}
        </AnimatePresence>

        <AnimatePresence>
          {menuOpen && (
            <SystemMenu
              key="menu"
              onOpen={openApp}
              onTidy={view.phone ? undefined : tidy}
              onWallpaper={() => setWp((i) => (i + 1) % WALLPAPER_COUNT)}
              onScreensaver={sleep}
              onShutdown={shutdown}
              onClose={closeMenu}
            />
          )}
        </AnimatePresence>

        {!view.phone && (
          <Bar open={wins.map((w) => w.id)} active={activeId} menuOpen={menuOpen} onMenu={toggleMenu} onApp={onBarApp} />
        )}

        <AnimatePresence>{!booted && <BootScreen key="boot" fadeIn={restarted} onDone={finishBoot} />}</AnimatePresence>
        <AnimatePresence>{saver && <Screensaver key="saver" onDone={wake} />}</AnimatePresence>
      </div>
    </MotionConfig>
  );
}
