import React from "react";
import { skillCategories } from "@/lib/data";

export function Skills() {
  return (
    <div className="pad stack stack--wide">
      {skillCategories.map((c) => (
        <section key={c.title}>
          <h3 className="subheading">{c.title}</h3>
          <ul className="tags">
            {c.skills.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
