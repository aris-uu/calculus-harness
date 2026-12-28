// Navigation: a bar at the bottom on phones, a rail at the side on wide screens. It stays while screens change; screens that need full attention hide it.
import "@material/web/focus/md-focus-ring.js";
import "@material/web/ripple/ripple.js";
import { html, nothing, render } from "lit";
import { L } from "./i18n.ts";
import { icon, type IconName } from "./icon.ts";
import "./shell.css";

const PLACES: [hash: string, name: string, off: IconName, on: IconName, also: string[]][] = [
  ["", L("Beranda", "Home"), "home", "homeOn", ["setelan"]],
  ["topik", L("Topik", "Topics"), "book", "bookOn", ["materi", "graf"]],
  ["kuis", L("Kuis", "Quizzes"), "paper", "paperOn", []],
  ["kemajuan", L("Kemajuan", "Progress"), "insights", "insightsOn", ["hasil", "dasar", "keterampilan"]],
];
/** none: no navigation. wide: only the rail, because on a phone the screen has its own actions at the bottom. */
export type Frame = "all" | "wide" | "none";
let due = 0, last: [HTMLElement, string, Frame] | undefined;
/** How many skills are due for review: a badge on Kemajuan, where they are listed. */
export function badge(n: number) { if (n !== due) { due = n; if (last) shell(...last); } }
const nav = document.createElement("nav");
nav.setAttribute("aria-label", L("Navigasi", "Navigation"));
export function shell(app: HTMLElement, name: string, frame: Frame) {
  last = [app, name, frame];
  app.dataset.frame = frame;
  if (frame === "none") { nav.remove(); return; }
  if (!nav.isConnected) app.after(nav);
  nav.dataset.frame = frame;
  render(html`${PLACES.map(([hash, label, off, on, also]) => {
    const here = hash === name || also.includes(name);
    return html`<a href="#/${hash}" class=${here ? "on" : ""} aria-current=${here ? "page" : "false"}><md-focus-ring inward></md-focus-ring><span class="spot"><span class="pill"><md-ripple></md-ripple>${icon(here ? on : off)}</span>${hash === "kemajuan" && due ? html`<span class="due" aria-hidden="true">${due > 99 ? "99+" : due}</span>` : nothing}</span><span class="name">${label}${hash === "kemajuan" && due ? html`<span class="vh">, ${L(`${due} perlu diulang`, `${due} due for review`)}</span>` : nothing}</span></a>`;
  })}`, nav);
}
