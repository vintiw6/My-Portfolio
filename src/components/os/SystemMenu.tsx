"use client";

import React, { useEffect, useRef, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { soundOn, subscribeSound, toggleSound } from "@/lib/sound";
import { APPS, AppId, EXTRA_APPS } from "./apps";
import { Icon } from "./Icon";
import { keepOnMainThread } from "./Window";

type Props = {
  onOpen: (id: AppId) => void;
  onTidy?: () => void;
  onWallpaper: () => void;
  onScreensaver: () => void;
  onShutdown: () => void;
  onClose: () => void;
};

export function SystemMenu({ onOpen, onTidy, onWallpaper, onScreensaver, onShutdown, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const sound = useSyncExternalStore(subscribeSound, soundOn, () => false);

  useEffect(() => {
    const items = () => [...(ref.current?.querySelectorAll<HTMLElement>("button") ?? [])];
    items()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        document.querySelector<HTMLElement>("[data-menu-button]")?.focus();
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const all = items();
      const i = all.indexOf(document.activeElement as HTMLElement);
      all[(i + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length]?.focus();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (!ref.current?.contains(t) && !t.closest("[data-menu-button]")) onClose();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [onClose]);

  const act = (fn: () => void) => () => {
    fn();
    onClose();
  };

  return (
    <motion.div
      ref={ref}
      role="menu"
      aria-label="System"
      className="sysmenu"
      onUpdate={keepOnMainThread}
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20, transition: { duration: 0.14, ease: "easeIn" } }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      {EXTRA_APPS.map((id) => (
        <button key={id} role="menuitem" onClick={act(() => onOpen(id))}>
          <Icon name={APPS[id].icon} size={32} /> {APPS[id].title}
        </button>
      ))}
      <hr />
      {onTidy && (
        <button role="menuitem" onClick={act(onTidy)}>
          Tidy windows
        </button>
      )}
      <button role="menuitem" onClick={onWallpaper}>
        Change wallpaper
      </button>
      <button role="menuitemcheckbox" aria-checked={sound} onClick={toggleSound}>
        Sounds <span className="sysmenu__state">{sound ? "On" : "Off"}</span>
      </button>
      <button role="menuitem" onClick={act(onScreensaver)}>
        Screensaver
      </button>
      <hr />
      <button role="menuitem" onClick={act(onShutdown)}>
        Shut down
      </button>
    </motion.div>
  );
}
