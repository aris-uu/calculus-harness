// Shows a trick's animation. auto: plays once by itself, then pause and replay. steps: one move at a time, driven by the page around it.
import "@material/web/iconbutton/filled-tonal-icon-button.js";
import { html, nothing, render } from "lit";
import { icon } from "../icon.ts";
import { L } from "../i18n.ts";
import { text } from "../tex.ts";
import { Film } from "./motion.ts";
import { line, type Strategy } from "./tokens.ts";
import "./film.css";

const MOTION = 400, PAUSE = 1400, BOUNCE = .35; // ms, ms, share: tuned by hand on the mockup in dev/strategy-motion
const spoken = (s: string) => {
  while (/\\frac\{[^{}]*\}\{[^{}]*\}/.test(s)) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, L("$1 per $2", "$1 over $2"));
  return s.replaceAll("\\times", "×").replaceAll("\\div", "÷").replace(/\^\{?(\w+)\}?/g, L(" pangkat $1", " to the power $1"));
};

export interface FilmView {
  /** The move shown, from 0, and the last one. */
  readonly at: number; readonly last: number;
  /** The next move, at once, even in the middle of one. */
  next(): void; back(): void; replay(): void;
  destroy(): void;
}
export async function mountFilm(host: HTMLElement, s: Strategy, o: { steps?: boolean; changed?(): void } = {}): Promise<FilmView> {
  await Promise.all(["48px KaTeX_Main", "italic 48px KaTeX_Math"].map(f => document.fonts.load(f))).catch(() => []);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, box = document.createElement("div"), stage = document.createElement("div");
  box.className = `film ${o.steps ? "by-move" : ""}`; stage.className = "film-stage"; stage.setAttribute("role", "img");
  host.replaceChildren(box);
  let film: Film | undefined, t = 0, dir = 0, stop = 0, last = 0, dead = false, shown = -1, drawn = "";
  const at = () => film?.at(t) ?? 0, done = () => !!film && t >= film.total;

  const view = () => {
    const i = at(), end = done(), key = `${i}/${dir}/${end}`;
    if (!o.steps) box.querySelector<HTMLElement>(".film-bar i")?.style.setProperty("scale", `${film?.total ? t / film.total : 0} 1`);
    if (key === drawn) return; // the rest changes only from move to move
    drawn = key;
    stage.setAttribute("aria-label", spoken(line(s.steps[i])));
    const act: [Parameters<typeof icon>[0], string] = dir > 0 ? ["pause", L("Jeda", "Pause")] : end ? ["restart", L("Putar lagi", "Replay")] : calm ? ["right", L("Langkah berikutnya", "Next step")] : ["play", L("Putar", "Play")];
    render(html`${stage}<p class="film-say body-l" aria-live="polite">${text(s.steps[i].say)}</p>
      ${o.steps ? nothing : html`<div class="film-ctl"><md-filled-tonal-icon-button aria-label=${act[1]} title=${act[1]} @click=${toggle}>${icon(act[0])}</md-filled-tonal-icon-button><div class="film-bar" aria-hidden="true"><i style="scale:${film?.total ? t / film.total : 0} 1"></i></div></div>`}`, box);
    if (i !== shown) { shown = i; o.changed?.(); }
  };
  const paint = () => { film!.draw(t); view(); };
  const run = (d: number, to: number) => {
    stop = to; if (calm) { t = to; dir = 0; return paint(); }
    const idle = !dir; dir = d; if (idle) { last = performance.now(); requestAnimationFrame(tick); }
  };
  const tick = (now: number) => {
    if (!dir || dead) return;
    t += dir * Math.min(50, Math.max(0, now - last)); last = now; // a hidden tab must not skip ahead when it comes back
    if (dir > 0 ? t >= stop : t <= stop) { t = stop; dir = 0; }
    paint(); if (dir) requestAnimationFrame(tick);
  };
  const next = () => { const n = Math.min(at() + 1, s.steps.length - 1); t = Math.max(t, film!.start[n]); run(1, film!.rest[n]); };
  const toggle = () => {
    if (dir > 0) { dir = 0; return paint(); }
    if (done()) t = 0;
    calm ? next() : run(1, film!.total);
  };
  view(); // the stage needs its size before the film can be laid out
  film = new Film(stage, s, MOTION, PAUSE, BOUNCE); drawn = ""; paint();
  if (!o.steps && !calm) run(1, film.total);
  let width = stage.clientWidth;
  const size = new ResizeObserver(() => { if (!dead && stage.clientWidth && stage.clientWidth !== width) { width = stage.clientWidth; film!.measure(); paint(); } });
  size.observe(stage);
  return {
    get at() { return at(); }, last: s.steps.length - 1, next,
    back() { const i = at(); if (!i) return; t = Math.min(t, film!.start[i] + MOTION); run(-1, film!.start[i] - 1); }, // by then the springs have all but settled
    replay() { const i = at(); if (!i) return; dir = 0; t = film!.start[i]; run(1, film!.rest[i]); },
    destroy() { dead = true; dir = 0; size.disconnect(); box.remove(); },
  };
}
