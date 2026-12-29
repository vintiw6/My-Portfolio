"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { profile } from "@/lib/data";
import { APPS, AppId, BAR_APPS } from "./apps";
import { Icon } from "./Icon";

export function Clock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
    tick();
    const t = setInterval(tick, 15_000);
    return () => clearInterval(t);
  }, []);
  return <span className="clock">{time}</span>;
}

/** Launcher and task switcher in one. */
export function Bar({
  open,
  active,
  menuOpen,
  onMenu,
  onApp,
}: {
  open: AppId[];
  active: AppId | null;
  menuOpen: boolean;
  onMenu: () => void;
  onApp: (id: AppId) => void;
}) {
  const extras = open.filter((id) => !BAR_APPS.includes(id));
  return (
    <footer className="bar">
      <button className="bar__item bar__logo" data-menu-button aria-expanded={menuOpen} aria-haspopup="menu" onClick={onMenu}>
        <Icon name="logo" size={32} />
        <span className="bar__name">System 26</span>
      </button>
      <nav className="bar__apps" aria-label="Apps">
        <AnimatePresence initial={false} mode="popLayout">
          {[...BAR_APPS, ...extras].map((id) => (
            <motion.button
              key={id}
              layout="position"
              data-task={id}
              className={`bar__item ${open.includes(id) ? "bar__item--open" : ""} ${active === id ? "bar__item--active" : ""}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24, transition: { duration: 0.15 } }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => onApp(id)}
              title={APPS[id].title}
            >
              <Icon name={APPS[id].icon} size={32} />
              <span className="bar__label">{APPS[id].title}</span>
            </motion.button>
          ))}
        </AnimatePresence>
      </nav>
      <a className="btn btn--primary bar__resume" href={profile.resume} target="_blank" rel="noreferrer">
        Resume
      </a>
      <Clock />
    </footer>
  );
}
