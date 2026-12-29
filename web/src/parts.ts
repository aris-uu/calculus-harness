// Pieces that several screens share: the mark of a skill's state, rows, the top bar, messages, dates in words.
import "@material/web/focus/md-focus-ring.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/ripple/ripple.js";
import { html, nothing, svg } from "lit";
import { nodeRole, type Graph, type NodeRole, type Skill } from "./data.ts";
import { lang, L, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import type { Fluency, Goal, Learner, Status } from "./learn/types.ts";
import { able, begin, date, daysTo } from "./learning.ts";
import "./parts.css";

// ---- the mark: one shape per state, the same everywhere ----

/** Points around a circle with n soft bumps: Material's "cookie". */
const cookie = (n: number, r: number, a: number) => "M" + Array.from({ length: 90 }, (_, i) => { const t = (i / 90) * 2 * Math.PI, R = r * (1 + a * Math.cos(n * t)); return `${(12 + R * Math.sin(t)).toFixed(2)} ${(12 - R * Math.cos(t)).toFixed(2)}`; }).join("L") + "Z";
const COOKIE = cookie(8, 10.7, 0.075), CHECK = "M7.6 12.4l3 3 5.9-6.3";
/** The bare shape, for large celebrations. */
export const cookieShape = html`<svg class="cookie" viewBox="0 0 24 24" aria-hidden="true"><path d=${COOKIE}/></svg>`;
const arc = (i: number, n: number) => { const g = 0.42, a = (i / n) * 2 * Math.PI + g / 2, b = ((i + 1) / n) * 2 * Math.PI - g / 2, p = (t: number) => `${(12 + 9 * Math.sin(t)).toFixed(2)} ${(12 - 9 * Math.cos(t)).toFixed(2)}`; return `M${p(a)}A9 9 0 ${b - a > Math.PI ? 1 : 0} 1 ${p(b)}`; };
export const stateName = (s: Status) => ({ placed: L("Bisa, dari tes awal", "Can do, from the first test"), unsure: L("Belum pasti", "Not sure yet"), missing: L("Belum bisa", "Can't do yet"), new: L("Belum dicoba", "Not started"), learning: L("Sedang dipelajari", "Learning"), can: L("Bisa", "Can do"), held: L("Dikuasai", "Mastered"), refresh: L("Perlu diulang", "Due for review") })[s];
/** ring: not practised, and not known from the first test. Ring with a tick: the first test says they can. Ring in parts: successes so far. Disc: can do. Cookie: still could after some days. Cookie with an arrow: due again. */
export const mark = (s: Status, m?: { wins: number; need: number }, cls = "") => {
  const need = Math.min(5, m?.need ?? 3), wins = Math.min(need, m?.wins ?? 1);
  return html`<svg class="mark ${s} ${cls}" viewBox="0 0 24 24" role="img" aria-label=${stateName(s)}><title>${stateName(s)}</title>${
    s === "new" || s === "unsure" || s === "missing" ? svg`<circle class="ring" cx="12" cy="12" r="9"/>`
    : s === "placed" ? svg`<circle class="on" cx="12" cy="12" r="9"/><path class="on" d=${CHECK}/>`
    : s === "learning" ? svg`${Array.from({ length: need }, (_, i) => svg`<path class=${i < wins ? "on" : "ring"} d=${arc(i, need)}/>`)}`
    : s === "can" ? svg`<circle class="fill" cx="12" cy="12" r="10.5"/><path class="tick" d=${CHECK}/>`
    : s === "held" ? svg`<path class="fill" d=${COOKIE}/><path class="tick" d=${CHECK}/>`
    : svg`<path class="fill" d=${COOKIE}/><path class="tick" d="M16.2 10.2A4.7 4.7 0 1 0 16.6 13.4M16.6 7.6v2.9h-2.9"/>`}</svg>`;
};
export const markOf = (learner: Learner, id: string, cls = "") => mark(learner.status(id), learner.mastery(id), cls);

/** Fluent: the shape of lasting skills with a bolt. */
export const fluencyMark = (s: Fluency["state"], cls = "") => { const n = fluencyName(s); return s === "fluent" ? html`<svg class="mark held ${cls}" viewBox="0 0 24 24" role="img" aria-label=${n}><title>${n}</title><path class="fill" d=${COOKIE}/><path class="tick" d="M13.2 6.2L8 13h3.6l-.8 4.8L16 11h-3.6z"/></svg>` : mark(s === "can" ? "can" : "new", undefined, cls); };
export const fluencyName = (s: Fluency["state"]) => ({ no: L("Belum", "Not yet"), can: L("Bisa", "Can do"), fluent: L("Lancar", "Fluent") })[s];
export const kindName = (kind: NodeRole) => ({ concept: L("Konsep", "Concept"), fact: L("Hafalan", "Fact"), trick: L("Trik", "Trick"), skill: L("Keterampilan", "Skill") })[kind];
export const nodeKindBadge = (nodeOrRole: Skill | NodeRole) => {
  const role: NodeRole = typeof nodeOrRole === "string" ? nodeOrRole : nodeRole(nodeOrRole);
  const ic = role === "concept" ? "bulb" : role === "fact" ? "bookmark" : role === "trick" ? "route" : "bolt";
  return html`<span class="node-kind label-l">${icon(ic)}${kindName(role)}</span>`;
};
export const kindFilters = (active: NodeRole | undefined, select: (kind?: NodeRole) => void) => html`
  <div class="chips" role="group" aria-label=${L("Jenis materi", "Material type")}>
    ${([undefined, "concept", "fact", "trick", "skill"] as const).map(k => html`<button type="button" class="chip label-l" aria-pressed=${active === k} @click=${() => select(k)}>
      <md-ripple></md-ripple>${active === k ? icon("check") : nothing}${k ? kindName(k) : L("Semua", "All")}</button>`)}
  </div>`;

export function gridSummary(g: Graph, learner: Learner, id: string) {
  const ids = g.children.get(id);
  if (!ids?.length) return "";
  const fs = ids.map(k => learner.fluency(k));
  const fluent = fs.filter(f => f?.state === "fluent").length;
  const quick1 = fs.filter(f => f?.state === "can" && !f.slow && f.days.some(d => d.quick)).length;
  const base = L(`${fluent}/${ids.length} fakta lancar`, `${fluent}/${ids.length} facts fluent`);
  return quick1 ? `${base} · ${L(`${quick1} cepat (1/2 hari)`, `${quick1} quick (1/2 days)`)}` : base;
}
const slowLabel = () => L("Lambat", "Slow");
const isUntimed = (f: Fluency) => f.state === "can" && !f.days.length;
const isQuickOne = (f: Fluency) => f.state === "can" && !f.slow && f.days.some(d => d.quick);
const factStatus = (f: Fluency) => {
  const last = f.days.at(-1);
  if (f.state === "fluent") return last ? `${L("Lancar", "Fluent")} · ${secs(last.ms)}` : L("Lancar", "Fluent");
  if (f.state === "no") return L("Belum", "Not yet");
  if (f.slow) return last ? `${L("Bisa · lambat", "Can do · slow")} · ${secs(last.ms)}` : L("Bisa · lambat", "Can do · slow");
  if (isQuickOne(f)) return `${L("Cepat · 1/2 hari", "Quick · 1/2 days")}${last ? ` · ${secs(last.ms)}` : ""}`;
  if (isUntimed(f)) return L("Bisa · belum diukur", "Can do · not timed yet");
  return last ? `${L("Bisa", "Can do")} · ${secs(last.ms)}` : L("Bisa", "Can do");
};
const quickOneMark = () => html`<svg class="mark quick" viewBox="0 0 24 24" aria-hidden="true"><circle class="fill" cx="12" cy="12" r="10"/><path class="tick" d=${CHECK}/></svg>`;

/** The coordinates set the order. Operand labels come from the localized fact, even for offset grids. */
export function fluencyGrid(g: Graph, learner: Learner, groupId: string, selected: string | undefined, onSelect: (id: string) => void) {
  const ids = g.children.get(groupId);
  if (!ids?.length) return nothing;
  const rows = new Map<number, Map<number, Skill>>(), columns = new Map<number, string>(), labels = new Map<number, string>();
  const strip: Skill[] = [];
  let operation = "";
  const isDiv = groupId === "a_divfact" || ids.some((id) => title(g.byId.get(id)!).includes("÷"));
  for (const id of ids) {
    const n = g.byId.get(id)!, grid = n.auto?.grid;
    if (!grid) { strip.push(n); continue; }
    const operands = title(n).match(/(\d+)\s*([×+−–-])\s*(\d+)/);
    const isSub = !isDiv && !!operands && /[−–-]/.test(operands[2]);
    // Subtraction stores [diff, subtrahend] in auto.grid; key rows by the actual minuend so cells match row/column headers.
    const r = isSub ? Number(operands![1]) : grid[0];
    const c = isSub ? Number(operands![3]) : grid[1];
    if (!rows.has(r)) rows.set(r, new Map());
    rows.get(r)!.set(c, n);
    labels.set(r, isDiv ? String(grid[0]) : (operands?.[1] ?? String(r)));
    columns.set(c, isDiv ? String(grid[1]) : (operands?.[3] ?? String(c)));
    operation ||= isDiv ? "×↔÷" : (operands?.[2] ?? "");
  }
  const rowKeys = [...rows.keys()].sort((a, b) => a - b);
  const cols = [...columns.keys()].sort((a, b) => a - b);
  const cell = (n: Skill, showTitle = false) => {
    const f = learner.fluency(n.id)!, label = `${title(n)}: ${factStatus(f)}`;
    const cls = `fact ${f.state}${isUntimed(f) ? " untimed" : isQuickOne(f) ? " quick" : ""} label-l`;
    return html`<button type="button" class=${cls} aria-pressed=${selected === n.id} aria-label=${label} title=${label} @click=${() => onSelect(n.id)}>
      <md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>${showTitle ? title(n) : nothing}
      ${f.state === "fluent" ? icon("bolt") : f.state === "can" ? icon("check") : nothing}
      ${f.slow ? html`<span class="slow">${icon("warn")}</span>` : nothing}</button>`;
  };
  const chosen = selected && ids.includes(selected) ? g.byId.get(selected) : undefined;
  const facts = rows.size > 1 ? strip : ids.map(id => g.byId.get(id)!);
  return html`<div class="fluency-grid">
    <div class="legend body-m"><span>${fluencyMark("fluent")}${fluencyName("fluent")}</span>
      <span>${quickOneMark()}${L("Cepat 1/2", "Quick 1/2")}</span>
      <span>${fluencyMark("can")}${fluencyName("can")}</span>
      <span>${fluencyMark("no")}${fluencyName("no")}</span>
      <span>${icon("warn")}${slowLabel()}</span></div>
    ${rows.size > 1 ? html`<div class="matrix"><table class="label-l" aria-label=${title(g.byId.get(groupId)!)}>
      <thead><tr><th aria-label=${isDiv ? L("Faktor perkalian dan pembagian", "Multiplication and division factors") : nothing}>${operation}</th>${cols.map(c => html`<th scope="col">${columns.get(c)}</th>`)}</tr></thead>
      <tbody>${rowKeys.map(r => { const row = rows.get(r)!; return html`<tr><th scope="row">${labels.get(r)}</th>
        ${cols.map(c => html`<td>${row.has(c) ? cell(row.get(c)!) : nothing}</td>`)}</tr>`; })}</tbody>
    </table></div>` : nothing}
    ${facts.length ? html`<div class="facts">${facts.map(n => cell(n, true))}</div>` : nothing}
    ${chosen ? html`<div class="fact-actions">
      <div aria-live="polite"><b class="title-m">${title(chosen)}</b><p class="body-m">${factStatus(learner.fluency(chosen.id)!)}</p></div>
      <md-filled-tonal-button href="#/latih/${chosen.id}">${L("Latih fakta ini", "Practise this fact")}</md-filled-tonal-button>
      <md-icon-button href="#/materi/${chosen.id}" aria-label=${L("Buka materi", "Open skill")} title=${L("Buka materi", "Open skill")}>${icon("right")}</md-icon-button>
    </div>` : nothing}
  </div>`;
}

const sec = (ms: number) => Math.max(1, Math.round(ms / 1000));
export const secs = (ms: number) => `${sec(ms)} ${L("detik", "s")}`;
/** Thinking time, after what it was before. */
export const seconds = (ms: number, was?: number) => html`<span class="secs">${was !== undefined && sec(was) !== sec(ms) ? html`${sec(was)} <span role="img" aria-label=${L("menjadi", "to")}>→</span> ` : nothing}<b>${secs(ms)}</b></span>`;

const RANK: Status[] = ["held", "can", "refresh", "placed", "learning", "unsure", "missing", "new"];
/** How far a group of skills is: one mark each while they fit, a bar beyond that. pop: how many of the last ready ones are new. */
export function strip(learner: Learner, ids: string[], max = 18, pop = 0) {
  const st = ids.map((i) => learner.status(i)).sort((a, b) => RANK.indexOf(a) - RANK.indexOf(b)), n = st.filter(able).length;
  if (ids.length <= max) return html`<div class="strip" aria-hidden="true">${ids.map((i) => i).sort((a, b) => RANK.indexOf(learner.status(a)) - RANK.indexOf(learner.status(b))).map((i, k) => markOf(learner, i, k < n && k >= n - pop ? "pop" : ""))}</div>`;
  return track(st);
}
/** Shares of each state in a bar; the numbers stand next to it in words. */
export const track = (st: Status[]) => html`<div class="track" aria-hidden="true">${([["able", able], ["placed", (s: Status) => s === "placed"], ["learning", (s: Status) => s === "learning"], ["new", (s: Status) => s === "new" || s === "unsure" || s === "missing"]] as const).map(([k, f]) => { const n = st.filter(f).length; return n ? html`<i class=${k} style="flex-grow:${n}"></i>` : nothing; })}</div>`;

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
/** Goes to another screen in place of this one, so that "back" never returns here: for screens that are over, like results. */
export const swap = (to: string) => { history.replaceState({ n: trail.depth }, "", to); dispatchEvent(new HashChangeEvent("hashchange")); };
/** To the screen before this one, whichever it was; up: where to go when there is none. */
export const goBack = (up: string) => { if (trail.depth > 0) history.back(); else swap(up); };
export const top = (o: { cls?: string; back?: string; title?: unknown; end?: unknown }) => html`<div class="bar ${o.cls ?? "w1"}">
  ${o.back ? html`<md-icon-button aria-label=${L("Kembali", "Back")} title=${L("Kembali", "Back")} @click=${() => goBack(o.back!)}>${icon("back")}</md-icon-button>` : nothing}
  ${o.title ? html`<div class="bar-title title-l">${o.title}</div>` : nothing}<span class="sp"></span>${o.end ?? nothing}</div>`;
/** Instead of a screen or a question that couldn't be fetched. */
export const noLoad = (retry: () => void) => html`<div class="pg trouble" role="alert"><p class="title-m">${navigator.onLine ? L("Halaman ini gagal dimuat.", "This page didn't load.") : L("Kamu sedang offline. Sambungkan internet untuk membuka halaman ini.", "You're offline. Connect to the internet to open this page.")}</p>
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
  catch (e) { console.warn(e); say(navigator.onLine ? L("Gagal memulai. Coba lagi.", "Couldn't start. Try again.") : L("Kamu sedang offline. Sambungkan internet, lalu coba lagi.", "You're offline. Connect to the internet and try again.")); }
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
