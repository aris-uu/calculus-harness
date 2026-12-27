// The worked solution: the list of steps (also used by lessons and examples), the answer key and the similar example.
import { html, nothing, type TemplateResult } from "lit";
import { isChoice, isInput, type Graph, type Step, type Variant } from "./data.ts";
import { departs, skillAt } from "./coach.ts";
import { icon } from "./icon.ts";
import { L } from "./i18n.ts";
import type { Draft } from "./learn/types.ts";
import { dock, lower, mline, nameOf, sheet, teachable, type Sheet } from "./playerui.ts";
import { rich, text } from "./tex.ts";

export interface ListOptions {
  /** Steps shown so far. */
  upto: number;
  /** Steps whose reason is open. */
  open: Set<number>; toggle(i: number): void;
  g: Graph; own: string;
  /** "Learn this step". */
  learn?(skill: string): void;
  /** The student says that their own work departs here. */
  mark?(i: number): void;
  /** At the end of the first line of a step. */
  end?(i: number): unknown;
  /** Shown under one step: the student's own line. */
  under?(i: number): unknown;
  /** Replaces the line of a step: a field, or nothing yet. */
  line?(i: number): unknown;
  state?(i: number): "ok" | "shown" | "now" | "later" | "";
}
export function stepList(st: Step[], o: ListOptions): TemplateResult {
  return html`<ol class="steps">${st.map((s, i) => {
    if (i >= o.upto) return nothing;
    const why = !!s.w && o.state?.(i) !== "now" && o.state?.(i) !== "later", open = why && o.open.has(i), k = skillAt(st, i, o.own), is = o.state?.(i) ?? "";
    return html`<li class="step ${is} ${i === o.upto - 1 ? "last" : ""}">
      <span class="n" aria-hidden="true">${is === "ok" ? icon("check") : i + 1}</span>
      <div class="do"><span class="title-s">${text(s.d)}</span>${why ? html`<button class="why label-l" aria-expanded=${open} @click=${() => o.toggle(i)}><md-ripple></md-ripple>${L("Kenapa?", "Why?")}</button>` : nothing}${o.end?.(i) ?? nothing}</div>
      ${o.line?.(i) ?? mline(s.x)}
      ${why ? html`<div class="reason ${open ? "open" : ""}" ?inert=${!open}><div><p class="body-m">${text(s.w!)}</p>
        ${(o.learn && k !== o.own && teachable(o.g, k)) || o.mark ? html`<div class="links">
          ${o.learn && k !== o.own && teachable(o.g, k) ? html`<md-text-button @click=${() => o.learn!(k)}>${L("Pelajari", "Learn")} ${lower(nameOf(o.g, k))}</md-text-button>` : nothing}
          ${o.mark ? html`<md-text-button @click=${() => o.mark!(i)}>${L("Punyaku beda di sini", "Mine differs here")}</md-text-button>` : nothing}</div>` : nothing}</div></div>` : nothing}
      ${o.under?.(i) ?? nothing}</li>`;
  })}</ol>`;
}

/** The steps, or only the answer where nobody has written any. null: the answer can only be shown in place. */
export function solution(v: Variant): Step[] | null {
  if (v.st?.length) return v.st;
  if (isInput(v)) return [{ d: L("Jawaban", "Answer"), x: v.a.map((a, i) => `${(v.l?.[i] ?? "").replace(/\$/g, "")} ${a}`.trim()).join(v.un ? "\\;,\\;" : "\\quad ") }];
  return null;
}
/** What the student answered last, for comparing. */
export function mine(v: Variant, d: Draft): TemplateResult | null {
  if (isInput(v)) {
    const x = d.lines.filter((l) => l.x), last = x.at(-1), all = d.more?.typed ?? (v.a.length > 1 ? x.map((l) => l.x) : last ? [last.x] : []);
    return all.length ? html`${mline(all.map((s, i) => `${(all.length > 1 ? (v.l?.[i] ?? "") : last?.l || v.l?.[0] || "").replace(/\$/g, "").replace(/[^=\s]$/, "$& =")} ${s}`.trim()).join("\\quad "))}` : null;
  }
  return isChoice(v) && typeof d.value === "number" ? html`<div>${rich(v.o[d.value])}</div>` : null;
}

/** The answer key. d.steps: how far it is open. */
export function openKey(p: { g: Graph; v: Variant; own: string; d: Draft; save(): void; learn?(skill: string): void; fresh?: { label: string; run(): void }; closed(): void }): Sheet {
  const st = solution(p.v)!, d = p.d, open = new Set<number>(), my = d.tries || d.lines.some((l) => l.x) ? mine(p.v, d) : null;
  const known = departs(st, d, p.own, isInput(p.v) && p.v.a.length === 1), all = () => d.steps >= st.length;
  const show = (n: number) => { d.steps = Math.min(n, st.length); p.save(); s.update(); s.el.querySelector(".step.last")?.scrollIntoView({ block: "nearest", behavior: "smooth" }); if (all() && !p.fresh) s.el.querySelector<HTMLElement>("md-icon-button")?.focus(); };
  const go = () => { if (!all()) show(d.steps + 1); else if (p.fresh) { const f = p.fresh; void s.close(true); f.run(); } else void s.close(); };
  const at = () => d.more?.marked ?? known ?? st.length - 1;
  if (!d.steps) d.steps = 1;
  const s: Sheet = sheet(L("Kunci", "Solution"), () => ({
    body: html`<div class="prompt small">${text(p.v.p)}</div>
      ${stepList(st, { upto: d.steps, open, g: p.g, own: p.own, toggle: (i) => { open.has(i) ? open.delete(i) : open.add(i); s.update(); },
        learn: p.learn && ((k) => { void s.close(true); p.learn!(k); }),
        mark: known === null && st.length > 1 && d.more?.marked === undefined ? (i) => { (d.more ??= {}).marked = i; (d.failed ??= []).push(skillAt(st, i, p.own)); p.save(); s.update(); } : undefined,
        under: (i) => (i === at() && my ? html`<div class="mine"><span class="label-l">${known !== null || d.more?.marked !== undefined ? L("Punyamu, beda mulai dari sini", "Yours, different from here") : L("Punyamu", "Yours")}</span>${my}</div>`
          : i === d.more?.marked ? html`<div class="mine"><span class="label-l">${L("Punyamu beda mulai dari sini", "Yours differs from here")}</span></div>` : nothing) })}
      ${all() && p.v.msg ? html`<p class="body-l msg">${text(p.v.msg)}</p>` : nothing}`,
    foot: dock(all() ? (p.fresh ? { label: p.fresh.label, run: go } : { label: L("Tutup", "Close"), run: go }) : { label: L("Langkah berikutnya", "Next step"), run: go }, all() ? null : { label: L("Semua", "All"), run: () => show(st.length) }),
  }), { enter: go, closed: p.closed });
  p.save();
  return s;
}

/** A question like this one with its whole solution (hint 4). */
export function openAlike(g: Graph, v: Variant, own: string, closed: () => void): Sheet {
  const open = new Set<number>(), st = solution(v)!;
  const s: Sheet = sheet(L("Contoh serupa", "Similar example"), () => ({
    body: html`<div class="prompt small">${text(v.p)}</div>${stepList(st, { upto: st.length, open, g, own, toggle: (i) => { open.has(i) ? open.delete(i) : open.add(i); s.update(); } })}`,
    foot: dock({ label: L("Kembali ke soal", "Back to the problem"), run: () => void s.close() }),
  }), { enter: () => void s.close(), closed });
  return s;
}
