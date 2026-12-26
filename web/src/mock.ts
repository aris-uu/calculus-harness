// A whole paper: free movement between the problems, a clock that can be hidden, nothing marked before the end.
import { html, nothing, render } from "lit";
import { attempt, clock, draft0, seedOf } from "./coach.ts";
import { isInput, loadQuestion, type Graph, type InputVariant, type Paper, type Question } from "./data.ts";
import { icon } from "./icon.ts";
import { L, title } from "./i18n.ts";
import type { KindView } from "./kinds/index.ts";
import * as log from "./learn/log.ts";
import type { Draft, Session } from "./learn/types.ts";
import { check } from "./math.ts";
import type { MathInput } from "./mathinput.ts";
import { fill } from "./lesson.ts";
import { sizeOf } from "./problem.ts";
import { confirm, dock, dropBoard, fit, focusMain, onEnter, onHide, stopwatch, type View } from "./playerui.ts";
import { openKey, solution } from "./solution.ts";
import { svg, text } from "./tex.ts";
import type { WorksheetView } from "./worksheet.ts";

/** The problems of a paper; the numbers differ from one sitting to the next. */
export function paperItems(g: Graph, p: Paper, sitting: number): NonNullable<Session["mock"]> {
  const items = p.items.flatMap((id) => { const x = g.exam.get(id), q = x?.qs[0]; return x && q ? [{ q: q.id, v: sitting % Math.max(1, q.n), skills: x.uses, pts: x.pts }] : []; });
  return { items, drafts: items.map(() => null) };
}

export async function mountMock(page: HTMLElement, s: Session, g: Graph, o: { save(s: Session): void; leave(): void; again(lost: string[]): void }): Promise<View> {
  const m = s.mock!, paper = g.quizzes.find((p) => "id" in s.goal && p.id === s.goal.id), limit = s.minutes * 60e3;
  const [qs, mathinput, worksheet, lines, kinds] = await Promise.all([Promise.all(m.items.map((x) => loadQuestion(x.q))), import("./mathinput.ts"), import("./worksheet.ts"), import("./lines.ts"), import("./kinds/index.ts")]);
  const item = (i: number) => { const q: Question = qs[i], n = m.items[i].v % q.v.length; return { q, n, v: q.v[n] }; };
  let at = Math.max(0, m.drafts.findLastIndex((d) => d?.at)), dead = false, turning = false, over: { close(q?: boolean): unknown } | undefined;
  let input: MathInput | undefined, ws: WorksheetView | undefined, kind: KindView | undefined, one = stopwatch(0);
  const all = stopwatch(s.ms), work = document.createElement("div");
  work.className = "work";
  const draft = (i: number): Draft => (m.drafts[i] ??= draft0());
  const store = () => {
    if (s.ended) return;
    const d = draft(at), v = item(at).v;
    d.ms = one.ms(); s.ms = all.ms();
    if (ws) d.lines = ws.lines(); else if (input) d.lines = input.values().map((x, i) => ({ l: isInput(v) ? v.l?.[i] ?? "" : "", x })); else if (kind) { d.value = kind.value() ?? undefined; d.part = d.value === undefined ? kind.draft() ?? undefined : undefined; }
    o.save(s);
  };
  const filled = (i: number) => { const d = m.drafts[i]; return !!d && (d.value !== undefined || d.lines.some((l) => l.x)); };
  const strip = () => { const old = [input, ws, kind]; input = ws = kind = undefined; return () => old.forEach((x) => x?.destroy()); };
  async function open(i: number) {
    if (turning) return;
    turning = true; if (input || ws || kind) store();
    m.drafts.forEach((d, j) => { if (d) d.at = j === i ? 1 : 0; });
    const clean = strip(), { q, n, v } = item(i), d = draft(i); at = i; d.at = 1;
    one.stop(); one = stopwatch(d.ms);
    const host = document.createElement("div"); work.replaceChildren(host); draw();
    if (!isInput(v)) kind = kinds.mountKind(host, q.kind, v, { seed: seedOf(`${s.id}${q.id}${n}`), onChange: () => { store(); draw(); }, onSubmit: on });
    else if (v.w && v.a.length === 1) ws = worksheet.mountWorksheet(host, v, { lines: d.lines.length ? d.lines : undefined, live: false, onChange: () => { store(); draw(); }, onLine: (j) => { const r = lines.checkLine(v, ws!.lines(), j); if (r.kind === "ask" || r.kind === "nudge" && r.code !== "finish") ws!.mark(j, r); else ws!.focus(j + 1); store(); } });
    else input = mathinput.mountMathInput(host, v, { onSubmit: on, onChange: () => { store(); draw(); } });
    clean();
    if (kind && (d.value ?? d.part) !== undefined) kind.set(d.value ?? d.part);
    if (input) fill(host, d.lines.map((l) => l.x));
    draw(); page.querySelector(".pv-body")!.scrollTop = 0; ws?.focus(); input?.focus(0); store(); turning = false;
  }
  const on = () => (at < m.items.length - 1 ? void open(at + 1) : hand());
  const hand = () => { store(); const left = m.items.filter((_, i) => !filled(i)).length;
    confirm(left ? L(`${left} soal belum dijawab. Tetap kumpulkan?`, `${left} ${left === 1 ? "problem is" : "problems are"} unanswered. Hand in anyway?`) : L("Kumpulkan semua jawaban?", "Hand in all answers?"), L("Kumpulkan", "Hand in"), () => void mark()); };
  async function mark() {
    store(); all.stop(); one.stop(); clearInterval(tick);
    m.items.forEach((x, i) => {
      const { q, n, v } = item(i), d = draft(i), L1 = d.lines.filter((l) => l.x), sheet = isInput(v) && !!v.w && v.a.length === 1;
      let out: "right" | "wrong" | "skip" = "skip", tag: string | undefined;
      if (filled(i)) {
        if (!isInput(v)) { const r = kinds.checkKind(q.kind, v, d.value); out = r.out; tag = r.tag; }
        else if (sheet) { const r = L1.map((_, j) => lines.checkLine(v, L1, j)), w = r.find((y) => y.kind === "wrong"); out = r.some((y) => y.kind === "done") ? "right" : "wrong"; if (out === "wrong" && w?.kind === "wrong") { tag = w.tag; if (w.step !== undefined && v.st?.[w.step]?.k) d.failed = [v.st[w.step].k!]; } }
        else { const r = check(v as InputVariant, d.lines.map((l) => l.x)); out = r.kind === "right" ? "right" : "wrong"; tag = r.kind === "wrong" ? r.tag || undefined : undefined; if (out === "wrong" && !tag) (d.more ??= {}).unknown = d.lines.map((l) => l.x).join(" ; "); }
        d.tries = 1; if (tag) (d.more ??= {}).tag = tag;
      }
      const a = attempt({ q: q.id, v: n, item: v, skills: x.skills, mode: "mock", labelled: false, ctx: paper?.id }, d, { out, ...(sheet ? { lines: L1 } : isInput(v) ? { typed: d.lines.map((l) => l.x) } : { pick: d.value }) });
      log.record(a); s.done.push({ a: { t: "problem", q: q.id, v: n, skills: x.skills, mode: "mock", labelled: false }, attempt: a.id }); d.first = out === "right" ? "right" : "wrong";
    });
    s.ended = true; s.now = null; o.save(s);
    await dropBoard(); strip()(); if (!dead) { result(); focusMain(page); }
  }
  const total = () => m.items.reduce((n, x) => n + x.pts, 0), got = () => m.items.reduce((n, x, i) => n + (m.drafts[i]?.first === "right" ? x.pts : 0), 0);
  function result() {
    const lost = m.items.filter((_, i) => m.drafts[i]?.first !== "right").map((x) => x.q.split(".")[0]);
    render(html`<header class="pv-bar"><md-icon-button aria-label=${L("Tutup", "Close")} title=${L("Tutup", "Close")} @click=${o.leave}>${icon("close")}</md-icon-button><h1 class="title-m">${paper ? title(paper) : ""}</h1></header>
      <div class="pv-body end"><p class="score"><b>${got()}</b><span>/ ${total()}</span></p>
        <ul class="marks">${m.items.map((x, i) => { const { v } = item(i), ok = m.drafts[i]?.first === "right"; return html`<li><button ?disabled=${!solution(v)} @click=${() => { const d = structuredClone(draft(i)); d.steps = 0; over = openKey({ g, v, own: x.skills[0], d, save: () => {}, closed: () => {} }); }}><md-ripple></md-ripple>
          <span class="n">${i + 1}</span><span class="p">${text(v.p)}</span><span class="pts ${ok ? "ok" : ""}">${icon(ok ? "check" : filled(i) ? "close" : "remove")}${ok ? x.pts : 0}</span></button></li>`; })}</ul></div>
      ${dock(lost.length ? { label: L("Perbaiki", "Fix"), run: () => o.again(lost) } : { label: L("Selesai", "Done"), run: o.leave }, lost.length ? { label: L("Selesai", "Done"), run: o.leave } : null)}`, page);
    fit(page);
  }
  const time = () => (m.hide ? "" : clock(limit - all.ms()));
  function draw() {
    if (dead || s.ended) return;
    const { v } = item(at), last = at === m.items.length - 1;
    render(html`<header class="pv-bar"><md-icon-button aria-label=${L("Simpan dan tutup", "Save and close")} title=${L("Simpan dan tutup", "Save and close")} @click=${() => { store(); o.leave(); }}>${icon("close")}</md-icon-button>
        <md-icon-button aria-label=${m.hide ? L("Tampilkan waktu", "Show the time") : L("Sembunyikan waktu", "Hide the time")} title=${m.hide ? L("Tampilkan waktu", "Show the time") : L("Sembunyikan waktu", "Hide the time")} @click=${() => { m.hide = !m.hide; store(); draw(); }}>${icon(m.hide ? "eye" : "eyeOff")}</md-icon-button>
        <span class="clock title-m" role="timer">${time()}</span><span class="sp"></span><md-text-button @click=${hand}>${L("Kumpulkan", "Hand in")}</md-text-button></header>
      <nav class="nums" aria-label=${L("Soal", "Problems")}>${m.items.map((_, i) => html`<button aria-current=${i === at ? "true" : "false"} class=${filled(i) ? "has" : ""} aria-label=${`${L("Soal", "Problem")} ${i + 1}${filled(i) ? L(", sudah diisi", ", answered") : ""}`} @click=${() => void open(i)}><md-ripple></md-ripple>${i + 1}</button>`)}</nav>
      <div class="prompt pinned ${sizeOf(v.p)}" tabindex="-1">${text(v.p)}${v.f ? html`<div class="figure">${svg(v.f)}</div>` : nothing}<span class="pts">${m.items[at].pts} ${L("poin", "points")}</span></div>
      <div class="pv-body" tabindex="-1">${work}</div>
      ${isInput(v) ? html`<div class="pv-tools"><span class="sp"></span><md-filled-tonal-button @click=${on}>${last ? L("Kumpulkan", "Hand in") : L("Soal berikutnya", "Next problem")}</md-filled-tonal-button></div>` : dock({ label: last ? L("Kumpulkan", "Hand in") : L("Soal berikutnya", "Next problem"), run: on })}`, page);
    fit(page);
  }
  const tick = setInterval(() => { const c = page.querySelector(".clock"); if (c && !s.ended && !document.hidden) { const t = time(); if (c.textContent !== t) draw(); } }, 500);
  if (s.ended) result(); else await open(Math.min(at, m.items.length - 1));
  const off = [onEnter(() => { if (s.ended) o.leave(); else if (kind) on(); else { ws?.focus(); input?.focus(); } }), onHide(store)];
  return { destroy() { if (!s.ended) store(); dead = true; clearInterval(tick); off.forEach((f) => f()); all.stop(); one.stop(); over?.close(true); strip()(); } };
}
