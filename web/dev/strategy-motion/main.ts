// Mockup: a number strategy as one continuous animation, with the app's own theme and Material Web components.
import "@material/web/tabs/tabs.js";
import "@material/web/tabs/primary-tab.js";
import "@material/web/slider/slider.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/iconbutton/filled-icon-button.js";
import "@material/web/icon/icon.js";
import katex from "katex";
import "katex/dist/katex.min.css";
import { html, render } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import "../../src/base.css";
import "./style.css";
import { icon } from "../../src/icon.ts";
import { applyTheme } from "../../src/theme.ts";
import { Film } from "../../src/film/motion.ts";
import { STRATEGIES } from "./strategies.ts";

// a sandboxed frame has no storage, and the theme reads it
try { localStorage; } catch { Object.defineProperty(window, "localStorage", { value: { getItem: () => null, setItem() {}, removeItem() {} } }); }
applyTheme();
if (self !== top) document.body.classList.add("framed");
await document.fonts.load("48px KaTeX_Main");
const tex = (s: string) => unsafeHTML(katex.renderToString(s));
const mixed = (s: string) => s.split("$").map((x, i) => i % 2 ? tex(x) : x);

const app = document.getElementById("app")!, calm = matchMedia("(prefers-reduced-motion: reduce)");
let pick = 0, film: Film, t = 0, dir = 0, stop = 0, last = 0;
const KEY = "calc-trainer.motion", USUAL = { motion: 400, pause: 1400, bounce: 35 };
const pace: typeof USUAL = { ...USUAL, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };

function view() {
  const s = STRATEGIES[pick], i = film ? film.at(t) : 0, done = film && t >= film.total;
  const label = dir > 0 ? "Pause" : done ? "Replay" : "Play";
  render(html`<section class="card">
    <md-tabs aria-label="Problem" @change=${(e: Event) => { const n = (e.target as any).activeTabIndex; if (n >= 0 && n !== pick) open(n); }}>${STRATEGIES.map((x, n) => html`<md-primary-tab ?active=${n === pick}>${tex(x.problem)}</md-primary-tab>`)}</md-tabs>
    <div class="in">
      <h1 class="title-l">${s.name}</h1>
      <div class="stage" role="img" aria-label=${s.steps[i].toks.map(x => x.tex).join(" ").replaceAll("\\times", "×").replaceAll("^2", "²")}></div>
      <p class="body-l say">${mixed(s.steps[i].say)}</p>
      <md-slider id="pos" aria-label="Position in the animation" min="0" max=${film?.total ?? 1} step="10" .value=${t} @input=${(e: Event) => { dir = 0; t = (e.target as any).value; paint(); }}></md-slider>
      <div class="controls">
        <md-icon-button aria-label="Previous step" title="Previous step" ?disabled=${!t} @click=${back}>${icon("left")}</md-icon-button>
        <md-filled-icon-button aria-label=${label} title=${label} @click=${toggle}>${icon(dir > 0 ? "pause" : done ? "restart" : "play")}</md-filled-icon-button>
        <md-icon-button aria-label="Next step" title="Next step" ?disabled=${done} @click=${next}>${icon("right")}</md-icon-button>
      </div>
      <div class="pace">${dial("motion", "Motion", 150, 1500, 50)}${dial("bounce", "Bounce", 0, 60, 5, "%")}${dial("pause", "Pause", 0, 4000, 100)}</div>
    </div></section>`, app);
}
const dial = (k: keyof typeof USUAL, name: string, min: number, max: number, step: number, unit = "ms") => html`<span class="label-l" aria-hidden="true">${name}</span>
  <md-slider aria-label="${name}, ${unit}" min=${min} max=${max} step=${step} .value=${pace[k]} @input=${(e: Event) => tune(k, (e.target as any).value)} @change=${() => replay(k === "pause")}></md-slider><span class="body-m muted">${pace[k]}${unit === "%" ? unit : ` ${unit}`}</span>`;
/** Keeps the place in the animation while the timing under it changes. */
function tune(k: keyof typeof USUAL, v: number) {
  const i = film.at(t), done = t >= film.rest[i], part = (t - film.start[i]) / (film.rest[i] - film.start[i] || 1);
  pace[k] = v; localStorage.setItem(KEY, JSON.stringify(pace)); film.pace(pace.motion, pace.pause, pace.bounce / 100);
  dir = 0; t = done ? film.rest[i] : film.start[i] + part * (film.rest[i] - film.start[i]); paint();
}
/** Letting go of a slider shows the change at once: the current step again, or two steps with the pause between them. */
function replay(pause: boolean) {
  const end = film.rest.length - 1;
  const i = Math.min(Math.max(1, film.at(t)), pause ? end - 1 : end);
  t = film.start[i]; run(1, film.rest[pause ? i + 1 : i]);
}
const paint = () => { film.draw(t); view(); };
function run(d: number, to: number) {
  stop = to; if (calm.matches) { t = to; dir = 0; return paint(); }
  const idle = !dir; dir = d; if (idle) { last = performance.now(); requestAnimationFrame(tick); }
}
function tick(now: number) {
  if (!dir) return;
  // a hidden tab must not skip ahead when it comes back
  t += dir * Math.min(50, Math.max(0, now - last)); last = now;
  if (dir > 0 ? t >= stop : t <= stop) { t = stop; dir = 0; }
  paint(); if (dir) requestAnimationFrame(tick);
}
function toggle() {
  if (dir > 0) { dir = 0; return paint(); }
  if (t >= film.total) t = 0;
  // without motion, play means one step at a time
  if (calm.matches) return next();
  run(1, film.total);
}
function next() { // starts the next change at once, even in the middle of one
  const n = Math.min(film.at(t) + 1, film.rest.length - 1);
  t = Math.max(t, film.start[n]); run(1, film.rest[n]);
}
function back() {
  const i = film.at(t); if (!i) { dir = 0; t = 0; return paint(); }
  t = Math.min(t, film.start[i] + pace.motion); run(-1, film.start[i] - 1); // by then the springs have all but settled
}
function open(n: number) {
  pick = n; t = 0; dir = 0; view();
  film = new Film(app.querySelector(".stage")!, STRATEGIES[n], pace.motion, pace.pause, pace.bounce / 100); paint();
  if (!calm.matches) run(1, film.total);
}
app.addEventListener("keydown", e => { // on the slider the arrow keys go by steps, not by 10 ms
  if (!(e.target as HTMLElement).matches("#pos") || !/^Arrow/.test(e.key)) return;
  e.preventDefault(); e.stopPropagation(); /Right|Up/.test(e.key) ? next() : back();
}, true);
open(0);
let width = innerWidth;
addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; film.measure(); paint(); } });
(window as any).film = { seek: (n: number, ms: number) => { if (n !== pick) open(n); dir = 0; t = ms; paint(); }, get: () => film, time: () => t };
