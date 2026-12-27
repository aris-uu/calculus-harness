// What the question kinds share: shuffling, marks for right and wrong, choosing with the keyboard, fitting long formulas.
import "@material/web/icon/icon.js";
import "@material/web/ripple/ripple.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/iconbutton/filled-tonal-icon-button.js";
import "./mark.css";
import { html, nothing } from "lit";
import { unsafeSVG } from "lit/directives/unsafe-svg.js";
import add from "@material-symbols/svg-400/rounded/add.svg?raw";
import check from "@material-symbols/svg-400/rounded/check.svg?raw";
import close from "@material-symbols/svg-400/rounded/close.svg?raw";
import del from "@material-symbols/svg-400/rounded/delete.svg?raw";
import down from "@material-symbols/svg-400/rounded/arrow_downward.svg?raw";
import grip from "@material-symbols/svg-400/rounded/drag_indicator.svg?raw";
import out from "@material-symbols/svg-400/rounded/remove.svg?raw";
import up from "@material-symbols/svg-400/rounded/arrow_upward.svg?raw";
import { rng } from "../engine.ts";
import { L } from "../i18n.ts";

export interface KindView {
  /** null: nothing to check yet. */
  value(): unknown | null;
  /** Unfinished work too, in a form set() takes: for saving. */
  draft(): unknown;
  set(value: unknown): void;
  setDisabled(b: boolean): void;
  /** Marks the right answer in place, next to the student's own. */
  reveal(): void;
  destroy(): void;
}
/** instant: a tap is the answer, and the options keep their places from one question to the next. */
export interface KindOpts { seed: number; instant?: boolean; onChange(): void; onSubmit(): void }

const all = { add, check, close, del, down, grip, out, up };
const inner = Object.fromEntries(Object.entries(all).map(([k, v]) => [k, v.replace(/^<svg[^>]*>|<\/svg>\s*$/g, "")]));
export const ic = (n: keyof typeof all) => html`<md-icon aria-hidden="true"><svg viewBox="0 -960 960 960" fill="currentColor">${unsafeSVG(inner[n])}</svg></md-icon>`;

/** "ok": the right answer. "no": the student's own, where it differs. */
export type Mark = "ok" | "no" | "";
/** The badge that goes with data-m: a filled tick or an outlined cross, so that the two differ in shape. */
export const badge = (m: Mark) => (m ? html`<span class="k-badge" role="img" aria-label=${m === "ok" ? L("Jawaban benar", "Right answer") : L("Jawabanmu", "Your answer")}>${ic(m === "ok" ? "check" : "close")}</span>` : nothing);

export function shuffled(n: number, seed: number): number[] {
  const r = rng(seed), a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const EASE = "cubic-bezier(.2, 0, 0, 1)";
/** M3 expressive spatial spring, as a curve: overshoots a little. */
export const SPRING = "cubic-bezier(.38, 1.21, .22, 1)";

/** Runs f once per frame at most. */
export function frame(f: () => void) {
  let id = 0;
  const g = () => { id ||= requestAnimationFrame(() => { id = 0; f(); }); };
  g.stop = () => { cancelAnimationFrame(id); id = 0; };
  return g;
}

/** Formulas too wide for their .fit box get smaller, and below 72 % (a large formula, .f: 55 %) can be moved sideways. A formula in .one stays on one line if that is enough for it. */
export function fitter(root: HTMLElement, after?: () => void) {
  const run = () => {
    for (const el of root.querySelectorAll<HTMLElement>(".fit")) {
      el.style.fontSize = ""; el.classList.remove("wide");
      if (el.matches(".one")) { el.style.whiteSpace = "nowrap"; if (el.clientWidth < 0.72 * el.scrollWidth) el.style.whiteSpace = ""; }
      const w = el.clientWidth, s = el.scrollWidth;
      if (!w || s <= w + 1) continue;
      const k = Math.max(el.matches(".f") ? 0.55 : 0.72, (w / s) * 0.985);
      el.style.fontSize = `${parseFloat(getComputedStyle(el).fontSize) * k}px`;
      if (el.scrollWidth > el.clientWidth + 1) el.classList.add("wide");
    }
    after?.();
  };
  const soon = frame(run);
  let w = 0;
  const ro = new ResizeObserver(() => { if (root.clientWidth !== w) { w = root.clientWidth; run(); } });
  ro.observe(root);
  document.fonts?.ready.then(soon);
  document.fonts?.addEventListener("loadingdone", soon);
  return { run, stop() { ro.disconnect(); soon.stop(); document.fonts?.removeEventListener("loadingdone", soon); } };
}

/** Is this key press meant for the question at root? Not when typing elsewhere, in another question or on another button. */
export function mine(e: KeyboardEvent, root: HTMLElement): boolean {
  const t = e.target as HTMLElement;
  if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return false;
  return root.contains(t) || !t.closest?.("button, a, input, textarea, select, math-field, summary, [contenteditable], [role=dialog], md-text-button, md-icon-button, md-filled-button, md-filled-tonal-button, md-outlined-button, .k");
}
/** One of n things: digits, arrows, Enter to answer. Works without focusing first, as the question is the only one on screen. */
export function choose(root: HTMLElement, o: { n: number; at(): number; pick(i: number): void; submit(): void; off(): boolean }) {
  const key = (e: KeyboardEvent) => {
    if (o.off() || !mine(e, root)) return;
    const at = o.at(), d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (/^[1-9]$/.test(e.key) && +e.key <= o.n) o.pick(+e.key - 1);
    else if (e.key === "Enter" && at >= 0) o.submit();
    else if (d) o.pick(at < 0 ? (d > 0 ? 0 : o.n - 1) : (at + d + o.n) % o.n);
    else return;
    e.preventDefault();
    root.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]')?.focus();
  };
  addEventListener("keydown", key);
  return () => removeEventListener("keydown", key);
}

/** Speaks a change to a screen reader. */
export function speaker(root: HTMLElement) {
  const d = document.createElement("div");
  d.className = "k-say"; d.setAttribute("aria-live", "polite");
  root.append(d);
  return (s: string) => { d.textContent = s; };
}

/** Moves elements smoothly from where they were (see before()) to where they are now. */
export function flip(els: Iterable<HTMLElement>, was: Map<HTMLElement, DOMRect>, ms = 350) {
  if (still()) return;
  for (const el of els) {
    const a = was.get(el), b = el.getBoundingClientRect();
    if (!a || (Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1)) continue;
    el.animate([{ transform: `translate(${a.x - b.x}px, ${a.y - b.y}px)` }, { transform: "none" }], { duration: ms, easing: SPRING });
  }
}
export const before = (els: Iterable<HTMLElement>) => new Map([...els].map((e) => [e, e.getBoundingClientRect()]));
