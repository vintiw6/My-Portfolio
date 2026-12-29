"use client";

import { useState } from "react";
import { profile, projects, skillCategories } from "@/lib/data";

const PAGES = ["About", "Projects", "Skills", "Contact"] as const;
const others = projects.filter((p) => !p.object);

/** What fills the screen after moving in to the computer on the desk. */
export function Computer({ on }: { on: boolean }) {
  const [page, setPage] = useState<(typeof PAGES)[number]>("About");
  return (
    <section className="computer" data-on={on ? "" : undefined} inert={!on} aria-label="Computer">
      <div>
        <nav aria-label="Computer">
          {PAGES.map((name) => (
            <button key={name} aria-pressed={name === page} onClick={() => setPage(name)}>{name}</button>
          ))}
        </nav>
        <article>
          <h2>{page === "About" ? profile.name : page === "Projects" ? "More projects" : page}</h2>
          {page === "About" && profile.bio.map((text) => <p key={text}>{text}</p>)}
          {page === "Projects" && (
            <ul>
              {others.map((p) => (
                <li key={p.slug}>
                  <a href={p.demo ?? p.github} target="_blank" rel="noreferrer">{p.title}</a>
                  <p>{p.description}</p>
                </li>
              ))}
            </ul>
          )}
          {page === "Skills" && (
            <dl>
              {skillCategories.map((c) => (
                <div key={c.title}>
                  <dt>{c.title}</dt>
                  <dd>{c.skills.join(", ")}</dd>
                </div>
              ))}
            </dl>
          )}
          {page === "Contact" && (
            <ul>
              <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
              <li><a href={profile.github} target="_blank" rel="noreferrer">GitHub</a></li>
              <li><a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
              <li><a href={profile.resume} target="_blank" rel="noreferrer">Resume</a></li>
            </ul>
          )}
        </article>
      </div>
    </section>
  );
}
