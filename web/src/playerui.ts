// The pieces every page of the player is made of: the bar, the dock with the one main button, side sheets, short messages.
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/menu/menu.js";
import "@material/web/menu/menu-item.js";
import "@material/web/ripple/ripple.js";
import type { MdMenu } from "@material/web/menu/menu.js";
import { html, nothing, render, svg } from "lit";
import { ruleParts } from "./coach.ts";
import type { Graph } from "./data.ts";
import { icon, type IconName } from "./icon.ts";
import { L, title } from "./i18n.ts";
import { ALONE } from "./learn/plan.ts";
import type { Attempt, Draft, Session, Why } from "./learn/types.ts";
import { tex } from "./tex.ts";
import "./player.css";

export interface View { destroy(): void }
/** A skill that just moved: wins of need, and whether it was completed now. */
export interface Moved { skill: string; before: number; wins: number; need: number; mastered: boolean }
/** What the pages may ask of the player. */
export interface Ctx {
  g: Graph; s: Session;
  /** Skill of the detour that just ended, if this problem was left for one. */
  returned?: string;
  progress(): number;
  save(d: Draft): void;
  /** Records the attempt and moves the session on; the page stays until next(). */
  finish(a: Attempt): Promise<Moved[]>;
  /** For pages without an attempt: moves on and shows what comes next. */
  pass(ms: number): Promise<void>;
  next(): void;
  /** False: already two deep; the step should simply be shown. */
  detour(skill: string, d: Draft): Promise<boolean>;
  test(skill: string): void;
  leave(): void;
  /** In a detour: closes its card, back to the problem under it. */
  back?(): void;
}
export interface Item { icon: IconName; label: string; run(): void }

export const nameOf = (g: Graph, k: string) => { const s = g.byId.get(k); return s ? title(s) : ""; };
/** In the middle of a sentence. */
export const lower = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
export const teachable = (g: Graph, k: string) => { const s = g.byId.get(k); return !!s && (!!s.les || s.qs.length > 0); };
export const whyText = (g: Graph, w: Why): string => ({
  blocked: () => L(`Dibutuhkan untuk ${lower(nameOf(g, (w as { by: string }).by))}`, `Needed for ${lower(nameOf(g, (w as { by: string }).by))}`),
  due: () => L("Perlu diulang", "Due for review"),
  next: () => { const t = g.topic.get((w as { topic?: string }).topic ?? ""); return t ? L(`Berikutnya di ${title(t)}`, `Next in ${title(t)}`) : L("Materi berikutnya", "Next"); },
  goal: () => L("Untuk kuis atau ujianmu", "For your quiz or exam"),
  foundation: () => L("Dasar untuk banyak materi lain", "Many other skills build on it"),
  mix: () => L("Campuran materi yang baru dipelajari", "Mix of recent topics"),
  gap: () => L("Beberapa kali salah", "Missed a few times"),
  again: () => L("Coba lagi", "Try again"),
  warm: () => { const by = nameOf(g, (w as { by: string }).by); return L(`Supaya hitungannya lebih ringan saat kamu belajar ${lower(by)}`, `To make the calculations easier as you learn ${lower(by)}`); },
}[w.t]());

/** Active time in ms, on top of what a draft already has; stops while the app is in the background. */
export function stopwatch(base = 0) {
  let from = document.hidden ? 0 : performance.now(), sum = base;
  const flip = () => { if (document.hidden) { if (from) sum += performance.now() - from; from = 0; } else from ||= performance.now(); };
  document.addEventListener("visibilitychange", flip);
  return { ms: () => Math.round(sum + (from ? performance.now() - from : 0)), stop() { document.removeEventListener("visibilitychange", flip); } };
}
/** The longest pause between two keys or taps. The time to the first key alone would miss someone who types a sign and then thinks. */
export function pauses(clock: { ms(): number }) {
  let last = clock.ms(), most = 0;
  return { touch() { const t = clock.ms(); most = Math.max(most, t - last); last = t; }, longest: () => most, reset() { last = clock.ms(); most = 0; } };
}
/** Calls save when the page may be about to go away. */
export function onHide(save: () => void) {
  const f = () => { if (document.hidden) save(); };
  document.addEventListener("visibilitychange", f, true); addEventListener("pagehide", save, true);
  return () => { document.removeEventListener("visibilitychange", f, true); removeEventListener("pagehide", save, true); };
}
/** Enter anywhere that is not a field or a control. */
export function onEnter(run: () => void, over = false) {
  const f = (e: KeyboardEvent) => {
    if (!over && (document.documentElement.classList.contains("pv-side") || document.querySelector("dialog[open]"))) return;
    if (e.key !== "Enter" || e.repeat || e.isComposing || e.defaultPrevented) return;
    const t = e.target as HTMLElement;
    if (t.closest?.("button, a, input, math-field, md-text-button, md-icon-button, md-filled-button, md-filled-tonal-button, md-menu, [role=slider]")) return;
    e.preventDefault(); run();
  };
  addEventListener("keydown", f);
  return () => removeEventListener("keydown", f);
}

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const move = (el: Element, frames: Keyframe[], ms: number, easing = "cubic-bezier(.05, .7, .1, 1)") => el.animate(frames, { duration: still() ? 0 : ms, easing, fill: "both" }).finished.catch(() => {});
/** A card can be pulled down by its top edge to close it. */
export function slide(el: HTMLElement, close: () => void) {
  let id = -1, from = 0, since = 0, dy = 0;
  const top = (e: PointerEvent) => { const t = e.target as Element; return !t.closest("button, a, md-icon-button, md-menu, md-text-button, [popover]") && (!!t.closest(".pv-bar") || e.clientY - el.getBoundingClientRect().top < 48); };
  el.addEventListener("pointerdown", (e) => { if (e.button || !e.isPrimary || !top(e) || el.matches(".pv-sheet") && innerWidth >= 1100) return; id = e.pointerId; from = e.clientY; since = e.timeStamp; dy = 0; el.setPointerCapture(id); });
  el.addEventListener("pointermove", (e) => { if (e.pointerId !== id) return; dy = Math.max(0, e.clientY - from); el.style.translate = `0 ${dy}px`; });
  const end = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    id = -1;
    if (e.type === "pointerup" && (dy > 120 || dy > 32 && dy / (e.timeStamp - since) > .5)) return close(); // from where it is
    el.style.translate = ""; if (dy) el.animate([{ translate: `0 ${dy}px` }, { translate: "0 0" }], { duration: still() ? 0 : 200, easing: "cubic-bezier(.05, .7, .1, 1)" });
  };
  el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
}
/** Lets the keyboard slide away and gives its room back to the page. The field may stay: written lines are still read after the answer. */
export async function dropBoard(ms = 200) {
  const b = document.querySelector<HTMLElement>(".mi-board");
  if (!b) return;
  if (ms) await move(b, [{ translate: "0 0" }, { translate: "0 100%" }], ms, "cubic-bezier(.3, 0, .8, .15)");
  b.style.display = "none";
  if (![...document.querySelectorAll<HTMLElement>(".mi-board")].some((x) => x.style.display !== "none")) document.documentElement.style.removeProperty("--mi-height");
}

/** Wide formulas shrink a little, then scroll. */
export function fit(root: ParentNode, again = true) {
  if (again && document.fonts.status !== "loaded") void document.fonts.ready.then(() => fit(root, false));
  for (const el of root.querySelectorAll<HTMLElement>(".mline")) {
    el.style.fontSize = "";
    if (!el.clientWidth) continue;
    const r = el.clientWidth / el.scrollWidth;
    if (r < 1) el.style.fontSize = `${Math.max(0.74, r * 0.99)}em`;
    el.classList.toggle("wide", el.scrollWidth > el.clientWidth + 1);
  }
}
export const rule = (s: string) => html`<div class="pv-rule">${ruleParts(s).map((x) => mline(x))}</div>`;
export const mline = (s: string) => html`<div class="mline" tabindex="-1">${tex(`\\displaystyle ${s}`)}</div>`;

let whyId = 0;
function placeWhy(e: Event) {
  const pop = e.currentTarget as HTMLElement;
  if (!pop.isConnected || !pop.matches(":popover-open")) return;
  const bar = pop.closest<HTMLElement>(".pv-bar")!;
  const r = pop.previousElementSibling!.getBoundingClientRect();
  const top = bar.getBoundingClientRect().bottom + 4;
  pop.style.top = `${top}px`;
  pop.style.left = `clamp(8px, ${r.left}px, 100vw - min(320px, 100vw - 16px) - 8px)`;
  bar.style.setProperty("--why-space", `${pop.offsetHeight + 8}px`);
}

export function bar(c: Ctx, o: { title?: string; why?: Why; menu?: Item[]; extra?: unknown; count?: number | null }) {
  const text = o.why ? whyText(c.g, o.why) : "";
  const id = `pv-why-${whyId++}`;
  const menu = (e: Event) => { const m = (e.currentTarget as HTMLElement).nextElementSibling as MdMenu; m.anchorElement = e.currentTarget as HTMLElement; m.open = !m.open; };
  return html`<header class="pv-bar">
      <md-icon-button aria-label=${c.back ? L("Kembali ke soal", "Back to the problem") : L("Simpan dan tutup", "Save and close")} title=${c.back ? L("Kembali ke soal", "Back to the problem") : L("Simpan dan tutup", "Save and close")} @click=${() => (c.back ?? c.leave)()}>${icon("close")}</md-icon-button>
      <h1 class="title-m">${o.title ?? ""}</h1>
      ${text ? html`<span class="pv-why"><button type="button" popovertarget=${id} aria-label=${L("Kenapa ini?", "Why this?")} title=${L("Kenapa ini?", "Why this?")}>${icon("info")}</button><div id=${id} popover="auto" @toggle=${placeWhy} class="pv-pop body-m">${text}</div></span>` : nothing}
      <span class="sp"></span>${o.extra ?? nothing}
      ${o.menu?.length ? html`<span class="pv-menu"><md-icon-button aria-label=${L("Lainnya", "More")} title=${L("Lainnya", "More")} @click=${menu}>${icon("dots")}</md-icon-button>
        <md-menu positioning="popover" anchor-corner="end-end" menu-corner="start-end">${o.menu.map((m) => html`<md-menu-item @click=${m.run}>${icon(m.icon, "start")}<div slot="headline">${m.label}</div></md-menu-item>`)}</md-menu></span>` : nothing}
    </header>
    <div class="pv-prog"><div class="lin" role="progressbar" aria-label=${L("Kemajuan sesi", "Session progress")} aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(c.progress() * 100)} style=${`--lin:${c.progress()}`}><i></i></div>${o.count != null ? html`<span class="label-l muted">${L(`Soal ${o.count} dari ${ALONE}`, `Problem ${o.count} of ${ALONE}`)}</span>` : nothing}</div>`;
}

export interface Button { label: string; run(): void; off?: boolean }
/** The main button sits at the bottom right on every page, where the keyboard has its own. */
export const dock = (main: Button | null, side?: Button | null, top?: unknown) => html`<footer class="pv-dock ${top ? "said" : ""}">${top ?? nothing}
  <div class="pv-acts">${side ? html`<md-text-button class="mid" @click=${side.run}>${side.label}</md-text-button>` : nothing}
    ${main ? html`<md-filled-button class="main mid" ?disabled=${!!main.off} @click=${main.run}>${main.label}</md-filled-button>` : nothing}</div></footer>`;
/** Leaves the focus on the page, where Enter means the main button (onEnter); a focus ring nobody asked for would only distract. */
export const focusMain = (root: ParentNode) => requestAnimationFrame(() => root.querySelector<HTMLElement>(".pv-body")?.focus({ preventScroll: true }));

/** Successes on the way to "can do": one arc each. Completed: the ring closes around a check. */
export function ring(wins: number, need: number, before = wins, big = false) {
  const n = Math.max(1, need), gap = wins >= n ? 0 : 0.09, len = 1 / n - gap;
  return html`<svg class="ring ${big ? "big" : ""} ${wins >= n ? "full" : ""}" viewBox="0 0 48 48" role="img" aria-label=${L(`${wins} dari ${need}`, `${wins} of ${need}`)}>
    ${Array.from({ length: n }, (_, i) => { const a = i / n + gap / 2, p = (t: number) => `${(24 + 20 * Math.sin(2 * Math.PI * t)).toFixed(2)} ${(24 - 20 * Math.cos(2 * Math.PI * t)).toFixed(2)}`;
      return arc(`M${p(a)}A20 20 0 ${len > 0.5 ? 1 : 0} 1 ${p(a + Math.min(len, 0.9999))}`, i < wins ? (i >= before ? "on new" : "on") : ""); })}
    ${wins >= n ? check() : nothing}</svg>`;
}
const arc = (d: string, c: string) => svg`<path class=${c} d=${d} pathLength="1"/>`;
const check = () => svg`<path class="tick" d="M15 24.5l6.2 6.2L33.5 18.5" pathLength="1"/>`;

// ---- things that lie over a page ----
/** A sheet over the page on a phone, beside it on a wide screen. draw() gives its content; Escape or the arrow closes it. */
export function sheet(label: string, draw: () => { body: unknown; foot?: unknown }, o: { enter?(): void; closed?(): void } = {}) {
  const el = document.createElement("section"), back = document.activeElement as HTMLElement | null;
  el.className = "pv-sheet"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", label);
  const update = () => { const d = draw(); render(html`<header class="pv-bar"><md-icon-button aria-label=${L("Kembali ke soal", "Back to the problem")} title=${L("Kembali ke soal", "Back to the problem")} @click=${() => close()}>${icon("close")}</md-icon-button><h2 class="title-m">${label}</h2></header><div class="pv-body">${d.body}</div>${d.foot ?? nothing}`, el); fit(el); };
  const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } };
  let open = true;
  const enter = o.enter ? onEnter(() => o.enter!(), true) : () => {};
  const gone = () => { open = false; enter(); removeEventListener("keydown", key, true); document.documentElement.classList.remove("pv-side"); };
  async function close(quick = false) {
    if (!open) return;
    gone();
    if (!quick) { const wide = innerWidth >= 1100; await move(el, [{}, wide ? { translate: "100% 0" } : { translate: "0 100%" }], 220, "cubic-bezier(.3, 0, .8, .15)"); }
    el.remove();
    if (!quick) { back?.focus?.({ preventScroll: true }); o.closed?.(); }
  }
  document.body.append(el); document.documentElement.classList.add("pv-side"); addEventListener("keydown", key, true);
  slide(el, () => void close());
  update(); (el.querySelector("md-icon-button") as HTMLElement).focus({ preventScroll: true });
  return { el, update, close, get open() { return open; } };
}
export type Sheet = ReturnType<typeof sheet>;

/** A few choices from the bottom of the screen. */
export function choose(label: string, items: { label: string; run(): void }[]) {
  const d = document.createElement("dialog"), back = document.activeElement as HTMLElement | null;
  d.className = "pv-choose"; d.setAttribute("aria-label", label);
  const done = async (f?: () => void) => { await move(d, [{}, { translate: "0 100%" }], 160, "cubic-bezier(.3, 0, .8, .15)"); d.close(); d.remove(); if (f) f(); else back?.focus?.({ preventScroll: true }); };
  render(html`${items.map((x) => html`<button @click=${() => done(x.run)}><md-ripple></md-ripple>${x.label}</button>`)}`, d);
  d.addEventListener("cancel", (e) => { e.preventDefault(); void done(); });
  d.addEventListener("click", (e) => { if (e.target === d) void done(); });
  slide(d, () => void done());
  document.body.append(d); d.showModal();
  return () => d.remove();
}
/** A question that needs an answer before going on. */
export function confirm(text: string, yes: string, run: () => void) {
  const d = document.createElement("dialog");
  d.className = "pv-ask";
  const done = (f?: () => void) => { d.close(); d.remove(); f?.(); };
  render(html`<h2 class="headline-s">${text}</h2><div><md-text-button @click=${() => done()}>${L("Kembali", "Back")}</md-text-button><md-text-button @click=${() => done(run)}>${yes}</md-text-button></div>`, d);
  document.body.append(d); d.showModal();
}
addEventListener("resize", () => fit(document));
let snackTimer = 0;
export function snack(s: string) {
  document.querySelector(".pv-snack")?.remove();
  const el = document.createElement("div");
  el.className = "pv-snack body-m"; el.setAttribute("role", "status"); el.textContent = s;
  document.body.append(el); clearTimeout(snackTimer); snackTimer = window.setTimeout(() => el.remove(), 3000);
}
export async function copyLink(q: string, v: number) {
  const url = `${location.origin}${location.pathname}#/soal/${q}/${v}`;
  try { await navigator.clipboard.writeText(url); }
  catch { const t = document.createElement("textarea"); t.value = url; document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); } // plain http on the campus network has no clipboard API
  snack(L("Tautan disalin", "Link copied"));
}
