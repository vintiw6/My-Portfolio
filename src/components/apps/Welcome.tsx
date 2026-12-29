import React from "react";
import { profile } from "@/lib/data";
import type { AppCtx } from "../os/apps";

export function Welcome({ open }: AppCtx) {
  return (
    <div className="pad stack">
      <h3 className="heading">Hi, I&apos;m {profile.short}</h3>
      <p>
        This is System 26, a small pixel desktop I built to show my work. {profile.tagline}
      </p>
      <p>
        On a large screen, windows can be dragged, resized and minimized. If things get messy, open the System 26 menu and choose Tidy
        windows.
      </p>
      <div className="actions">
        <button className="btn btn--primary" onClick={() => open("projects")}>
          See projects
        </button>
        <button className="btn" onClick={() => open("snake")}>
          Play Snake
        </button>
      </div>
    </div>
  );
}
