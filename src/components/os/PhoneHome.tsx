"use client";

import React from "react";
import { profile } from "@/lib/data";
import { APPS, AppId } from "./apps";
import { Clock } from "./Bar";
import { Icon } from "./Icon";

const GRID: AppId[] = ["skills", "experience", "snake", "terminal", "welcome"];
const DOCK: AppId[] = ["projects", "about", "contact"];

export function PhoneHome({ onOpen, onMenu, menuOpen }: { onOpen: (id: AppId) => void; onMenu: () => void; menuOpen: boolean }) {
  const tile = (id: AppId) => (
    <button key={id} className="home-tile" data-task={id} onClick={() => onOpen(id)}>
      <span className="home-tile__art">
        <Icon name={APPS[id].icon} size={32} />
      </span>
      <span className="home-tile__label">{APPS[id].title}</span>
    </button>
  );
  return (
    <div className="home">
      <header className="home__card">
        <h1 className="home__name">{profile.name}</h1>
        <p>{profile.role}</p>
        <div className="home__meta">
          <span className="badge">Open to work</span>
          <Clock />
        </div>
      </header>
      <nav className="home__grid" aria-label="More apps">
        {GRID.map(tile)}
        <button className="home-tile" data-menu-button aria-haspopup="menu" aria-expanded={menuOpen} onClick={onMenu}>
          <span className="home-tile__art">
            <Icon name="logo" size={32} />
          </span>
          <span className="home-tile__label">System</span>
        </button>
      </nav>
      <nav className="home__dock" aria-label="Main apps">
        {DOCK.map(tile)}
        <a className="home-tile" href={profile.resume} target="_blank" rel="noreferrer">
          <span className="home-tile__art">
            <Icon name="resume" size={32} />
          </span>
          <span className="home-tile__label">Resume</span>
        </a>
      </nav>
    </div>
  );
}
