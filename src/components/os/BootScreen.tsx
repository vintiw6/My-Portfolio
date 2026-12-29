"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { keepOnMainThread } from "./Window";
import { profile } from "@/lib/data";
import { Icon } from "./Icon";

const LOG = [
  "VT-BIOS v2.6  (c) 2026 Tiwari Systems",
  "Memory test ........ 640K OK",
  "Detecting GPU ...... CUDA cores online",
  "Loading torch.sys",
  "Loading pandas.drv",
  "Mounting /projects",
];
const LINE_MS = 280;
const TOTAL_MS = 2500;
const EASE = [0.22, 1, 0.36, 1] as const;

/** Plays once, then hands over to the desktop. Any key or click skips it. */
export function BootScreen({ onDone, fadeIn }: { onDone: () => void; fadeIn: boolean }) {
  const [lines, setLines] = useState(1);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onDone();
  }, [onDone]);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const log = setInterval(() => setLines((n) => Math.min(LOG.length, n + 1)), LINE_MS);
    const end = setTimeout(finish, calm ? 900 : TOTAL_MS);
    window.addEventListener("keydown", finish);
    return () => {
      clearInterval(log);
      clearTimeout(end);
      window.removeEventListener("keydown", finish);
    };
  }, [finish]);

  return (
    <motion.div
      className="boot"
      onUpdate={keepOnMainThread}
      onClick={finish}
      role="button"
      tabIndex={0}
      aria-label="System 26 is starting. Press any key to skip."
      initial={fadeIn ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, pointerEvents: "none" }}
      transition={{ duration: 0.6, ease: "easeInOut" }}
    >
      <motion.div className="boot__stage" exit={{ scale: 1.12 }} transition={{ duration: 0.6, ease: "easeIn" }}>
        <motion.div
          className="boot__logo"
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <Icon name="logo" size={96} />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25, ease: EASE }}
        >
          <h1 className="boot__title">System 26</h1>
          <p className="boot__edition">{profile.name}</p>
        </motion.div>
        <motion.div
          className="boot__progress"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.6 }}
        >
          <div className="boot__blocks">
            <i />
            <i />
            <i />
          </div>
        </motion.div>
        <div className="boot__log">{LOG.slice(0, lines).join("\n")}</div>
      </motion.div>
      <p className="boot__prompt">Press any key to skip</p>
    </motion.div>
  );
}
