// Pieces that several screens share: the mark of a skill's state, rows, the top bar, messages, dates in words.
import "@material/web/focus/md-focus-ring.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/ripple/ripple.js";
import { html, nothing, svg } from "lit";
import type { Graph } from "./data.ts";
import { lang, L, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import type { Goal, Learner, SkillState } from "./learn/types.ts";
import { able, begin, date, daysTo } from "./learning.ts";
import "./parts.css";

// ---- the mark: one shape per state, the same everywhere ----

/** Points around a circle with n soft bumps: Material's "cookie". */
const cookie = (n: number, r: number, a: number) => "M" + Array.from({ length: 90 }, (_, i) => { const t = (i / 90) * 2 * Math.PI, R = r * (1 + a * Math.cos(n * t)); return `${(12 + R * Math.sin(t)).toFixed(2)} ${(12 - R * Math.cos(t)).toFixed(2)}`; }).join("L") + "Z";
const COOKIE = cookie(8, 10.7, 0.075), CHECK = "M7.6 12.4l3 3 5.9-6.3";
/** The bare shape, for large celebrations. */
export const cookieShape = html`<svg class="cookie" viewBox="0 0 24 24" aria-hidden="true"><path d=${COOKIE}/></svg>`;
const arc = (i: number, n: number) => { const g = 0.42, a = (i / n) * 2 * Math.PI + g / 2, b = ((i + 1) / n) * 2 * Math.PI - g / 2, p = (t: number) => `${(12 + 9 * Math.sin(t)).toFixed(2)} ${(12 - 9 * Math.cos(t)).toFixed(2)}`; return `M${p(a)}A9 9 0 ${b - a > Math.PI ? 1 : 0} 1 ${p(b)}`; };
export const stateName = (s: SkillState) => ({ new: L("Belum dicoba", "Not tried"), learning: L("Sedang dipelajari", "Learning"), can: L("Bisa", "Can do"), held: L("Bisa, sudah melekat", "Can do, it stuck"), refresh: L("Waktunya diulang", "Due again") })[s];
/** ring: not tried. Ring in parts: successes so far. Disc: can do. Cookie: still could after some days. Cookie with an arrow: due again. */
export const mark = (s: SkillState, m?: { wins: number; need: number }, cls = "") => {
  const need = Math.min(5, m?.need ?? 3), wins = Math.min(need, m?.wins ?? 1);
  return html`<svg class="mark ${s} ${cls}" viewBox="0 0 24 24" role="img" aria-label=${stateName(s)}><title>${stateName(s)}</title>${
    s === "new" ? svg`<circle class="ring" cx="12" cy="12" r="9"/>`
    : s === "learning" ? svg`${Array.from({ length: need }, (_, i) => svg`<path class=${i < wins ? "on" : "ring"} d=${arc(i, need)}/>`)}`
    : s === "can" ? svg`<circle class="fill" cx="12" cy="12" r="10.5"/><path class="tick" d=${CHECK}/>`
    : s === "held" ? svg`<path class="fill" d=${COOKIE}/><path class="tick" d=${CHECK}/>`
    : svg`<path class="fill" d=${COOKIE}/><path class="tick" d="M16.2 10.2A4.7 4.7 0 1 0 16.6 13.4M16.6 7.6v2.9h-2.9"/>`}</svg>`;
};
export const markOf = (learner: Learner, id: string, cls = "") => mark(learner.state(id), learner.mastery(id), cls);

const RANK: SkillState[] = ["held", "can", "refresh", "learning", "new"];
/** How far a group of skills is: one mark each while they fit, a bar beyond that. pop: how many of the last ready ones are new. */
export function strip(learner: Learner, ids: string[], max = 18, pop = 0) {
  const st = ids.map((i) => learner.state(i)).sort((a, b) => RANK.indexOf(a) - RANK.indexOf(b)), n = st.filter(able).length;
  if (ids.length <= max) return html`<div class="strip" aria-hidden="true">${ids.map((i) => i).sort((a, b) => RANK.indexOf(learner.state(a)) - RANK.indexOf(learner.state(b))).map((i, k) => markOf(learner, i, k < n && k >= n - pop ? "pop" : ""))}</div>`;
  return track(st);
}
/** Shares of each state in a bar; the numbers stand next to it in words. */
export const track = (st: SkillState[]) => html`<div class="track" aria-hidden="true">${([["able", able], ["learning", (s: SkillState) => s === "learning"], ["new", (s: SkillState) => s === "new"]] as const).map(([k, f]) => { const n = st.filter(f).length; return n ? html`<i class=${k} style="flex-grow:${n}"></i>` : nothing; })}</div>`;

// ---- rows ----

export interface Row { href?: string; click?: () => void; start?: unknown; head: unknown; sub?: unknown; end?: unknown; cls?: string; label?: string; disabled?: boolean }
/** One line of a grouped list (ul.group). */
export const row = (r: Row) => {
  const inner = html`${r.start ? html`<span class="lead">${r.start}</span>` : nothing}<span class="txt"><span class="head">${r.head}</span>${r.sub ? html`<span class="sub">${r.sub}</span>` : nothing}</span>${r.end ? html`<span class="trail">${r.end}</span>` : nothing}`;
  return html`<li class=${r.cls ?? ""}>${r.href ? html`<a class="row" href=${r.href} aria-label=${r.label ?? nothing}><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>${inner}</a>`
    : r.click ? html`<button class="row" type="button" ?disabled=${!!r.disabled} aria-label=${r.label ?? nothing} @click=${r.click}><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>${inner}</button>`
    : html`<div class="row">${inner}</div>`}</li>`;
};
export const skillRow = (g: Graph, learner: Learner, id: string, sub?: unknown) => row({ href: `#/materi/${id}`, start: markOf(learner, id), head: title(g.byId.get(id)!), sub });

// ---- bars, waiting, messages ----

/** Set by the router: whether there is a screen of ours to go back to. */
export const trail = { depth: 0 };
export const goBack = (up: string) => { if (trail.depth > 0) history.back(); else location.replace(up); };
export const top = (o: { cls?: string; back?: string; title?: unknown; end?: unknown }) => html`<div class="bar ${o.cls ?? "w1"}">
  ${o.back ? html`<md-icon-button aria-label=${L("Kembali", "Back")} title=${L("Kembali", "Back")} @click=${() => goBack(o.back!)}>${icon("back")}</md-icon-button>` : nothing}
  ${o.title ? html`<div class="bar-title title-l">${o.title}</div>` : nothing}<span class="sp"></span>${o.end ?? nothing}</div>`;
/** Instead of a screen or a question that couldn't be fetched. */
export const noLoad = (retry: () => void) => html`<div class="pg trouble" role="alert"><p class="title-m">${navigator.onLine ? L("Halaman ini gagal dimuat.", "This page didn't load.") : L("Halaman ini belum tersimpan di sini. Sambungkan internet.", "This page isn't saved here yet. Connect to the internet.")}</p>
  <md-filled-tonal-button @click=${retry}>${icon("refresh", "icon")}${L("Coba lagi", "Try again")}</md-filled-tonal-button></div>`;
let snack = 0;
export function say(text: string) {
  document.querySelector(".snack")?.remove();
  const d = Object.assign(document.createElement("div"), { className: "snack body-m", textContent: text });
  d.setAttribute("role", "status");
  document.body.append(d);
  clearTimeout(snack); snack = window.setTimeout(() => d.remove(), 6000);
}
let starting = false;
/** Starts a session and goes there; says what to do if its questions aren't on this device. */
export async function go(goal: Goal) {
  if (starting) return;
  starting = true;
  try { await begin(goal); }
  catch (e) { console.warn(e); say(navigator.onLine ? L("Belum bisa dimulai. Coba lagi.", "Couldn't start. Try again.") : L("Soal ini belum tersimpan di sini. Sambungkan internet, lalu coba lagi.", "These questions aren't saved here yet. Connect to the internet and try again.")); }
  finally { starting = false; }
}

// ---- words ----

const loc = lang === "en" ? "en-GB" : "id-ID";
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const day = (d: Date | number, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) => new Date(d).toLocaleDateString(loc, o);
/** "Hari ini", "Besok", "6 hari lagi". */
export const left = (s: string) => { const n = daysTo(s); return n === 0 ? L("Hari ini", "Today") : n === 1 ? L("Besok", "Tomorrow") : n > 1 ? L(`${n} hari lagi`, `In ${n} days`) : n === -1 ? L("Kemarin", "Yesterday") : day(date(s), { day: "numeric", month: "long" }); };
export const mins = (n: number) => `${Math.max(1, Math.round(n))} ${L("mnt", "min")}`;
export const ofTotal = (n: number, all: number) => L(`${n} dari ${all}`, `${n} of ${all}`);
