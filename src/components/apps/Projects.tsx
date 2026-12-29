"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { projects, Project } from "@/lib/data";
import { Icon } from "../os/Icon";

type Kind = Project["kind"];

const KIND: Record<Kind, string> = { ml: "ML", web: "Web", data: "Data", game: "Game" };
const FILTERS = ["all", "ml", "web", "data", "game"] as const;
const EASE = [0.22, 1, 0.36, 1] as const;

export function Projects() {
  const [filter, setFilter] = useState<"all" | Kind>("all");
  const [opened, setOpened] = useState<Project | null>(null);

  if (opened) return <ProjectDetail key={opened.slug} p={opened} onBack={() => setOpened(null)} />;

  const shown = projects.filter((p) => filter === "all" || p.kind === filter);
  return (
    <div className="projects">
      <div className="filters" role="group" aria-label="Filter projects">
        {FILTERS.map((k) => (
          <button key={k} className="filter" aria-pressed={filter === k} onClick={() => setFilter(k)}>
            {k === "all" ? "All" : KIND[k]}
          </button>
        ))}
      </div>
      <div className={`cards ${filter === "all" ? "cards--all" : ""}`}>
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <motion.button
              key={p.slug}
              layout
              layoutDependency={filter}
              className={`card tint--${p.kind} ${i === 0 ? "card--lead" : ""}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.1 + i * 0.035, duration: 0.35, ease: EASE } }}
              exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.15 } }}
              transition={{ layout: { duration: 0.35, ease: EASE } }}
              onClick={() => setOpened(p)}
            >
              <span className="card__art">
                <Icon name={p.icon} size={i === 0 ? 96 : 64} />
              </span>
              <span className="card__text">
                <span className="card__title">{p.title}</span>
                {i === 0 && <span className="card__desc">{p.description}</span>}
                <span className="card__kind">
                  {KIND[p.kind]}
                  {p.demo ? ", live demo" : ""}
                </span>
              </span>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ProjectDetail({ p, onBack }: { p: Project; onBack: () => void }) {
  return (
    <motion.article
      className="detail"
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      <button className="btn" onClick={onBack}>
        ← All projects
      </button>
      <div className={`detail__art tint--${p.kind}`}>
        <Icon name={p.icon} size={128} />
      </div>
      <h3 className="heading">{p.title}</h3>
      <p className="lede">{p.description}</p>
      <p className="muted">{p.tags.join(", ")}</p>
      <div className="actions">
        {p.demo && (
          <a className="btn btn--primary" href={p.demo} target="_blank" rel="noreferrer">
            Run demo
          </a>
        )}
        {p.writeup && (
          <a className="btn btn--primary" href={p.writeup} target="_blank" rel="noreferrer">
            Read analysis
          </a>
        )}
        <a className={`btn ${p.demo || p.writeup ? "" : "btn--primary"}`} href={p.github} target="_blank" rel="noreferrer">
          View source
        </a>
      </div>
    </motion.article>
  );
}
