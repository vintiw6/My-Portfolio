import React from "react";
import type { IconName } from "./Icon";
import type { Tile } from "./layout";
import { Welcome } from "../apps/Welcome";
import { About } from "../apps/About";
import { Projects } from "../apps/Projects";
import { Skills } from "../apps/Skills";
import { Experience } from "../apps/Experience";
import { Contact } from "../apps/Contact";
import { Snake } from "../apps/Snake";
import { Terminal } from "../apps/Terminal";

export type AppId =
  | "welcome"
  | "about"
  | "projects"
  | "skills"
  | "experience"
  | "contact"
  | "snake"
  | "terminal";

export type AppCtx = {
  open: (id: AppId) => void;
  close: () => void;
  active: boolean;
};

type AppDef = {
  title: string;
  icon: IconName;
  /** Size in rem when the window floats. */
  w: number;
  h: number;
  /** Place in the opening layout, for the windows that are part of it. */
  tile?: Tile;
  Component: React.ComponentType<AppCtx>;
};

export const APPS: Record<AppId, AppDef> = {
  projects: { title: "Projects", icon: "folder", w: 52, h: 38, tile: "main", Component: Projects },
  about: { title: "About", icon: "about", w: 30, h: 32, tile: "top", Component: About },
  contact: { title: "Contact", icon: "mail", w: 30, h: 28, tile: "bottom", Component: Contact },
  skills: { title: "Skills", icon: "skills", w: 34, h: 30, Component: Skills },
  experience: { title: "Experience", icon: "experience", w: 32, h: 20, Component: Experience },
  snake: { title: "Snake", icon: "snake", w: 27, h: 35, Component: Snake },
  terminal: { title: "Terminal", icon: "terminal", w: 40, h: 26, Component: Terminal },
  welcome: { title: "Read Me", icon: "welcome", w: 32, h: 26, Component: Welcome },
};

/** Always in the bar. The rest live in the system menu. */
export const BAR_APPS: AppId[] = ["projects", "about", "skills", "experience", "contact"];
export const EXTRA_APPS: AppId[] = ["snake", "terminal", "welcome"];
/** Opened on arrival, in this order. */
export const START_APPS: AppId[] = ["projects", "about", "contact"];
