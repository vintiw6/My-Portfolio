import React from "react";
import { profile } from "@/lib/data";
import type { AppCtx } from "../os/apps";

export function About({ open }: AppCtx) {
  return (
    <div className="pad stack">
      <div>
        <h1 className="heading heading--name">{profile.name}</h1>
        <p className="role">{profile.role}</p>
      </div>
      <span className="badge">Open to work</span>
      {profile.bio.map((p) => (
        <p key={p}>{p}</p>
      ))}
      <dl className="facts">
        {profile.stats
          .filter((s) => s.label !== "Status")
          .map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
      </dl>
      <div className="actions">
        <button className="btn" onClick={() => open("experience")}>
          Experience
        </button>
        <button className="btn" onClick={() => open("skills")}>
          Skills
        </button>
      </div>
    </div>
  );
}
