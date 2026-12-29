import React from "react";
import { experience } from "@/lib/data";

export function Experience() {
  return (
    <ol className="jobs pad">
      {experience.map((e) => (
        <li key={e.role + e.org} className="job">
          <h3 className="job__role">{e.role}</h3>
          <p>{e.org}</p>
          <p className="muted">
            {e.period}
            {e.status === "Active" ? ", current" : ""}
          </p>
        </li>
      ))}
    </ol>
  );
}
