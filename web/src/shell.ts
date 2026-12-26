// Navigation: a bar at the bottom on phones, a rail at the side on wide screens. It stays while screens change; screens that need full attention hide it.
import "@material/web/focus/md-focus-ring.js";
import "@material/web/ripple/ripple.js";
import { html, render } from "lit";
import { L } from "./i18n.ts";
import { icon, type IconName } from "./icon.ts";
import "./shell.css";

const PLACES: [hash: string, name: string, off: IconName, on: IconName, also: string[]][] = [
  ["", L("Beranda", "Home"), "home", "homeOn", ["setelan"]],
  ["topik", L("Topik", "Topics"), "book", "bookOn", ["materi", "graf"]],
  ["kuis", L("Kuis", "Quizzes"), "paper", "paperOn", []],
  ["kemajuan", L("Kemajuan", "Progress"), "insights", "insightsOn", ["hasil"]],
];
/** none: no navigation. wide: only the rail, because on a phone the screen has its own actions at the bottom. */
export type Frame = "all" | "wide" | "none";
const nav = document.createElement("nav");
nav.setAttribute("aria-label", L("Navigasi", "Navigation"));
export function shell(app: HTMLElement, name: string, frame: Frame) {
  app.dataset.frame = frame;
  if (frame === "none") { nav.remove(); return; }
  if (!nav.isConnected) app.after(nav);
  nav.dataset.frame = frame;
  render(html`${PLACES.map(([hash, label, off, on, also]) => {
    const here = hash === name || also.includes(name);
    return html`<a href="#/${hash}" class=${here ? "on" : ""} aria-current=${here ? "page" : "false"}><md-focus-ring inward></md-focus-ring><span class="pill"><md-ripple></md-ripple>${icon(here ? on : off)}</span><span class="name">${label}</span></a>`;
  })}`, nav);
}
