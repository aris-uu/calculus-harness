// One question: the statement stays in view, the work is checked, and whatever is said about it appears in one place, right under the work.
import { html, nothing, render } from "lit";
import { attempt, checkStep, counted, draft0, ending, independent, keyStep, levels, more, nextLevel, offerStop, place, response, seedOf, single, skillAt, stepLine, stepOf, stepQuestion, stepRows, strict, type Level, type Problem } from "./coach.ts";
import { isInput, loadLesson, loadQuestion, type InputVariant, type Lesson } from "./data.ts";
import { icon } from "./icon.ts";
import { L } from "./i18n.ts";
import type { KindView } from "./kinds/index.ts";
import { learner } from "./learn/model.ts";
import type { Card, Draft, Help, Learner, Line, Stuck } from "./learn/types.ts";
import type { LineVerdict } from "./lines.ts";
import { check } from "./math.ts";
import type { MathInput } from "./mathinput.ts";
import { fill, openLesson } from "./lesson.ts";
import type { PlotView } from "./plot.ts";
import { bar, choose, copyLink, dock, dropBoard, fit, focusMain, lower, mline, nameOf, rule, onEnter, onHide, pauses, ring, snack, stopwatch, teachable, type Ctx, type Item, type Moved, type Sheet, type View } from "./playerui.ts";
import { openAlike, openKey, solution } from "./solution.ts";
import { rich, svg, text } from "./tex.ts";
import type { StepsView } from "./worksheet.ts";

/** Long statements get smaller type, so that the work keeps its room. */
export const sizeOf = (p: string) => (p.replace(/\$[^$]*\$/g, "xxxxxx").length > 150 ? "small" : "");
const quietTitle: Partial<Record<Problem["mode"], () => string>> = {
  review: () => L("Ulang materi", "Review"), check: () => L("Tanpa bantuan", "On your own"), test: () => L("Tanpa bantuan", "On your own"), fix: () => L("Perbaikan soal kuis", "Quiz corrections"),
};

export async function mountProblem(page: HTMLElement, a: Problem, d0: Draft | undefined, c: Ctx): Promise<View> {
  const q = await loadQuestion(a.q), n = a.v % q.v.length, v = q.v[n], st = v.st, own = a.skills[0];
  const typed = isInput(v), sheeted = typed && !!v.w && v.a.length === 1, quiet = strict(a.mode), given = a.supplied ?? [], sol = solution(v);
  const [mathinput, worksheet, linesMod, kinds, plotMod] = await Promise.all([
    typed ? import("./mathinput.ts") : null, sheeted ? import("./worksheet.ts") : null, sheeted ? import("./lines.ts") : null, typed ? null : import("./kinds/index.ts"), v.g && q.kind !== "graph" ? import("./plot.ts") : null]);
  const end = sheeted ? ending(v) : "", asked = sheeted ? single(v) : v, rowsOf = sheeted && !quiet ? stepRows(st) : [];
  const alike = q.v.length > 1 && sol ? q.v[(n + 1) % q.v.length] : null;
  const rules = new Map<string, Lesson>(); // rules of the skills in this question, fetched before anyone asks
  if (!quiet) await Promise.all([...new Set([own, ...(st ?? []).map((_, i) => skillAt(st, i, own))])].filter((k) => c.g.byId.get(k)?.les).map((k) => loadLesson(k).then((l) => { rules.set(k, l); }, () => {})));
  const model: Learner = await learner(c.g);
  const d = structuredClone(d0 ?? draft0()), m = (d.more ??= {}), time = stopwatch(d.ms), pause = pauses(time), basic = !d0?.ms && a.skills.length === 1 && !!c.g.byId.get(own)?.auto?.q.includes(a.q);
  if (sheeted && !m.rows && d.lines.length > 1) { // kept from before the answer had a field of its own
    const old = d.lines.filter((l) => l.x);
    if (d.tries && rowsOf.length) { m.rows = [...old.map(() => -1), -1]; d.lines = [...old, { l: end, x: "" }]; } else d.lines = old.slice(-1);
  }
  if (c.returned) m.card = { t: "back", skill: c.returned };

  const work = document.createElement("div"), key = document.createElement("div");
  work.className = "work"; key.className = "slot";
  let input: MathInput | undefined, ws: StepsView | undefined, kind: KindView | undefined, plot: PlotView | undefined, over: Sheet | undefined;
  const count = counted(c.s, a); // now: the session has moved on by the time the answer is discussed
  let phase: "work" | "busy" | "right" | "wrong" | "spent" = "work", moved: Moved[] = [], dead = false;
  const plotEl = document.createElement("div");
  if (plotMod && v.g) { plotEl.className = "figure plot"; plot = plotMod.mountPlot(plotEl, v.g); }

  // ---- keeping the work ----
  const store = () => {
    d.ms = time.ms();
    if (ws) { d.lines = ws.lines(); m.rows = ws.steps(); } else if (input && m.card?.t !== "ask") d.lines = input.values().map((x, i) => ({ l: sheeted ? end : typed ? v.l?.[i] ?? "" : "", x }));
    if (kind) { d.value = kind.value() ?? undefined; d.part = d.value === undefined ? kind.draft() ?? undefined : undefined; }
    if (phase === "work" || phase === "wrong" || phase === "spent") c.save(d);
  };
  const say = (x?: Card) => { m.card = x; store(); draw(); show(); };
  /** Keeps what was just said and the line being written in view together. */
  const show = () => requestAnimationFrame(() => { const b = page.querySelector(".pv-body"), e = page.querySelector(".hear"); if (b && e && e.childElementCount) b.scrollTo({ top: Math.max(0, (e as HTMLElement).offsetTop + (e as HTMLElement).offsetHeight - b.clientHeight + 16), behavior: "smooth" }); });

  // ---- the work itself ----
  const accepted = (): Line[] => (ws && linesMod ? ws.lines().filter((_, i, all) => ["ok", "done"].includes(linesMod.checkLine(v as InputVariant, all, i).kind)) : []);
  const where = () => (st ? place(st, accepted(), d.at) : { step: 0, other: false });
  function mountWork(focus = true) {
    if (!typed) {
      kind = kinds!.mountKind(work, q.kind, v, { seed: seedOf(`${c.s.id}${a.q}${n}`), onChange: () => { pause.touch(); store(); draw(); }, onSubmit: answer });
      if ((d.value ?? d.part) !== undefined) kind.set(d.value ?? d.part);
    } else if (m.rows) {
      const n = d.lines.length - 1, rows = d.lines.map((l, i) => ({ ...l, step: m.rows![i] ?? -1, ...(!l.l && i < n && st?.[m.rows![i]] ? { name: st[m.rows![i]].d } : {}) }));
      ws = worksheet!.mountSteps(work, v, { rows, onLine, onChange: store });
      const open = recheck();
      if (focus) { ws.focus(open < 0 ? n : open); }
    } else {
      const old = input;
      input = mathinput!.mountMathInput(work, asked as InputVariant, { onSubmit: answer, onChange: () => { pause.touch(); store(); } });
      old?.destroy();
      fill(work, d.lines.map((l) => l.x));
      if (focus) input.focus(0);
    }
  }
  /** What a line is worth. A step that is asked for by name is held against that step; the answer against the question. */
  function judge(all: Line[], i: number): LineVerdict & { passed?: string[] } {
    const { x } = all[i], r = linesMod!.checkLine(v as InputVariant, all, i), step = ws?.steps()[i] ?? -1, last = i === all.length - 1;
    if (r.kind === "ask" || r.kind === "side") return r;
    if (last || r.kind === "done") {
      const c = check(v as InputVariant, [x]);
      if (c.kind === "right") return { kind: "done" };
      if (c.kind === "nudge") return { kind: "nudge", code: c.code };
      const msg = c.msg ?? mathinput!.formFeedback(c.reason);
      return { ...(r.kind === "wrong" ? r : {}), kind: "wrong", ...(c.tag ? { tag: c.tag } : {}), ...(msg ? { msg } : {}), passed: c.passed };
    }
    if ((r.kind === "unsure" || r.kind === "wrong") && all[i].l && st?.[step]?.a !== undefined) {
      const c = checkStep(stepQuestion(v, st, step), [x]);
      return c.kind === "right" ? { kind: "ok" } : c.kind === "nudge" ? { kind: "nudge", code: c.code } : { ...(r.kind === "wrong" ? r : {}), kind: "wrong", step };
    }
    return r;
  }
  /** Ticks for the steps that were right, after coming back. */
  /** Ticks the steps that are right. Returns the first one that is not. */
  function recheck() { const all = ws!.lines(); return all.slice(0, -1).map((l, i) => { const r = l.x ? judge(all, i) : undefined; if (r?.kind === "ok") ws!.mark(i, r); return r?.kind === "ok"; }).indexOf(false); }
  function onLine(i: number) {
    if (phase !== "work") return;
    const all = ws!.lines(), r = judge(all, i), step = ws!.steps()[i], last = i === all.length - 1;
    if (r.kind === "wrong") { ws!.mark(i, null); return miss({ typed: [all[i].x], tag: r.tag, msg: r.msg, passed: r.passed, step: r.step, ...(last ? { whole: true } : { line: i, whole: false }) }); }
    ws!.mark(i, r);
    if (r.kind === "done") { if (!last) ws!.set(all.length - 1, all[i].x); return void right(); }
    if (r.kind !== "ok" && r.kind !== "unsure") return store();
    if (m.card?.t !== "stop") m.card = undefined;
    m.reached = 0;
    const far = Math.max(step, stepOf(st!, all[i])), next = rowsOf.find((x) => x > far);
    if (i + 1 === all.length - 1 && next !== undefined) ws!.add(i + 1, stepLine(st!, next)); else ws!.focus(i + 1);
    store(); draw(); show();
  }
  /** The steps, once an answer was wrong: they start where the student is, and the answer stays below them. */
  function openSteps() {
    const x = input?.values()[0] ?? "", from = where().step, first = rowsOf.find((i) => i >= from) ?? rowsOf.at(-1)!, old = input;
    (document.activeElement as HTMLElement | null)?.blur?.(); // the button goes away; a field that took the focus from it would lose it again
    input = undefined; m.rows = [first, -1]; d.lines = [stepLine(st!, first), { l: end, x }].map(({ l, x }) => ({ l, x })); d.help = more(d.help, 1);
    if (m.card?.t === "say" && !m.card.known) m.card = undefined;
    mountWork(); old?.destroy(); store(); draw(); show();
  }

  function answer() {
    if (phase !== "work") return;
    if (kind) {
      const x = kind.value(); if (x == null) return;
      const r = kinds!.checkKind(q.kind, v, x);
      return r.out === "right" ? void right() : miss({ tag: r.tag, msg: r.msg, whole: true, typed: [JSON.stringify(x)] });
    }
    if (sheeted) {
      const x = input!.values(), r = judge([{ l: end, x: x[0] }], 0);
      if (r.kind === "nudge" || r.kind === "ask") return input!.nudge(0, r.kind === "ask" ? "ask" : r.code);
      if (r.kind === "side" && !quiet) return say({ t: "say", text: L("Ini salah satu langkahnya, belum jawabannya.", "This is one of the steps, not the answer yet."), known: true });
      if (r.kind === "done") return void right();
      return miss({ typed: x, whole: true, ...(r.kind === "wrong" ? { tag: r.tag, msg: r.msg, passed: r.passed, step: r.step } : {}) });
    }
    const x = input!.values(), r = check(v as InputVariant, x);
    if (r.kind === "nudge") return input!.nudge(r.field, r.code);
    if (r.kind === "right") return void right();
    const b = response(v as InputVariant, x);
    miss({ typed: x, tag: b?.tag ?? r.tag, msg: b?.msg ?? r.msg ?? mathinput!.formFeedback(r.reason), passed: r.passed ?? b?.passed, whole: true });
  }
  function miss(x: { typed: string[]; passed?: string[]; tag?: string; msg?: string; step?: number; line?: number; whole: boolean }) {
    d.tries++;
    if (x.whole) {
      d.first ??= "wrong";
      m.passed = x.passed?.length ? x.passed : undefined;
    } else d.help = more(d.help, 1);
    if (x.tag) m.tag = x.tag; else if (!x.msg) m.unknown ??= x.typed.join(" ; ");
    m.typed = typed && !ws ? x.typed : undefined;
    const sk = x.tag || (x.step !== undefined ? skillAt(st, x.step, own) : "");
    if (x.step !== undefined) (d.failed ??= []).push(skillAt(st, x.step, own));
    const miss = (m.missed ??= {}); if (sk) miss[sk] = (miss[sk] ?? 0) + 1;
    if (quiet) { m.card = x.msg ? { t: "say", text: x.msg, known: true } : undefined; return void lost(); }
    const step = x.step ?? (sk && st ? st.findIndex((s) => s.k === sk) : -1), at = step >= 0 ? step : where().step;
    if (offer(sk, miss[sk] ?? 0)) return say({ t: "stop", skill: sk, step: at, said: x.msg });
    if (x.msg) return say({ t: "say", text: x.msg, known: true });
    if (x.line !== undefined && x.step !== undefined) return say({ t: "say", text: L(`Cek langkah ini: ${lower(st![x.step].d)}.`, `Check this step: ${lower(st![x.step].d)}.`) });
    if (x.line !== undefined) return say({ t: "say", text: x.line ? L(`Baris ${x.line + 1} tidak sesuai dengan baris ${x.line}.`, `Line ${x.line + 1} doesn't follow from line ${x.line}.`) : L("Baris 1 belum cocok dengan soalnya.", "Line 1 doesn't match the problem yet.") });
    const k = typed && v.a.length === 1 && !sheeted ? keyStep(st, d.at) : null;
    if (k !== null) return askLine(k);
    say({ t: "say", text: L("Belum tepat.", "Not quite.") });
  }
  const offer = (sk: string, n: number) => a.mode !== "shared" && teachable(c.g, sk) && offerStop(sk, a.skills, n, model.status(sk), c.s.open.length, m.declined);

  // ---- one key line ----
  function askLine(step: number) {
    store(); m.card = { t: "ask", step };
    const sq = stepQuestion(v, st!, step), old = input;
    key.replaceChildren(); draw(); // a field must be in the document before it is set up
    input = mathinput!.mountMathInput(key, sq, { onSubmit: () => keyLine(sq, step), onChange: () => c.save(d) });
    old?.destroy();
    draw(); show(); input.focus(0);
  }
  function keyLine(sq: InputVariant, step: number) {
    const x = input!.values(), r = checkStep(sq, x);
    if (r.kind === "nudge") return input!.nudge(r.field, r.code);
    const good = r.kind === "right", sk = skillAt(st, step, own);
    d.at = good ? step + 1 : step; m.reached = 0;
    if (!good) { (d.failed ??= []).push(sk); const miss = (m.missed ??= {}); miss[sk] = (miss[sk] ?? 0) + 1; }
    backToWork(good ? { t: "ok", step } : offer(sk, m.missed![sk]) ? { t: "stop", skill: sk, step } : { t: "say", text: L(`Cek langkah ini: ${lower(st![step].d)}.`, `Check this step: ${lower(st![step].d)}.`) });
  }
  function backToWork(x?: Card) { m.card = x; draw(); mountWork(); c.save({ ...d, ms: time.ms() }); draw(); show(); }

  // ---- help ----
  // Question-wide hints precede the first step. Keep the count on the card
  // so a restored draft can continue without advancing the step's own levels.
  const hints = v.hints?.filter(h => h.trim()) ?? [];
  type HintCard = Extract<Card, { t: "hint" }> & { authored?: number };
  let authored = m.card?.t === "hint" ? (m.card as HintCard).authored ?? 0 : 0;
  const moreHints = (step: number) => step === 0 && !m.reached && authored < hints.length;
  const has = (step: number) => levels(st, step, { rule: rules.has(skillAt(st, step, own)), alike: !!alike });
  const refocus = () => { if (phase === "work") { input?.focus(); ws?.focus(); } };
  function hint(least: number = 0) {
    if (m.card?.t === "ask") { const s = m.card.step; backToWork(); d.at = s; }
    const { step, other } = where();
    if (m.hintAt !== step) { m.hintAt = step; m.reached = 0; m.shown = []; }
    if (moreHints(step)) {
      const level = ++authored === 1 ? 1 : 2;
      d.help = more(d.help, level);
      const card: HintCard = { t: "hint", step, level, authored };
      say(card); refocus(); return;
    }
    const free = st?.[step]?.k && given.includes(st[step].k!), lv = free ? 5 : nextLevel(has(step), Math.max(m.reached ?? 0, least));
    if (!lv || (lv === 5 && m.reached === 5)) return void openTheKey();
    give(lv, step, other);
  }
  function give(level: Level, step: number, other = false) {
    if (m.hintAt !== step) m.shown = [];
    m.shown = [...new Set([...(m.shown ?? []), level])]; d.help = more(d.help, level); m.reached = Math.max(level, m.hintAt === step ? m.reached ?? 0 : 0); m.hintAt = step;
    if (level === 5 && st) { d.steps = Math.max(d.steps, step + 1); d.at = Math.min(step + 1, st.length - 1); }
    say({ t: "hint", level, step, ...(other ? { other } : {}), ...(step === 0 && authored ? { authored } : {}) });
    if (level === 4) openExample(); else refocus();
  }
  const openExample = () => { if (alike) over = openAlike(c.g, alike, own, refocus); };
  const showStep = (step: number) => { if (m.card?.t === "stop") (m.declined ??= []).push(m.card.skill); give(5, step); };
  function stuck() {
    const as = (s: Stuck, run: () => void) => () => { m.stuck = s; run(); }, { step } = where(), sk = skillAt(st, step, own), all = has(step);
    if (m.card?.t === "ask") backToWork();
    choose(L("Aku bingung", "I'm stuck"), [
      { label: L("Tidak tahu mulai dari mana", "I don't know how to start"), run: as("start", () => (st ? give(all.includes(2) ? 2 : 1, step) : rules.has(own) ? give(3, 0) : openTheKey())) },
      { label: L("Tidak paham soalnya", "I don't understand the question"), run: as("question", () => { if (!alike) return rules.has(own) ? void lesson(own) : openTheKey(); d.help = more(d.help, 4); say({ t: "alike" }); refocus(); }) },
      { label: L("Macet di hitungannya", "I'm stuck on the algebra"), run: as("algebra", () => { if (st && sk !== own && a.mode !== "shared" && teachable(c.g, sk) && c.s.open.length < 2) say({ t: "stop", skill: sk, step }); else if (st) give(5, step); else openTheKey(); }) },
      { label: L("Lupa rumusnya", "I forgot the formula"), run: as("rule", () => { const k = rules.has(sk) ? sk : own; if (rules.has(k)) { if (all.includes(3)) give(3, step); else void lesson(k); } else if (st) give(all.includes(3) ? 3 : 5, step); else openTheKey(); }) },
    ]);
  }
  async function lesson(k: string) { d.help = more(d.help, 3); store(); over = await openLesson(c.g, k, refocus); }
  async function detour(skill: string, step: number) {
    store();
    if (step >= 0) d.at = Math.max(0, step);
    if (phase === "work") { await dropBoard(); }
    if (phase === "right") { if (!(await c.detour(skill, c.s.draft ?? draft0()))) snack(L("Selesaikan soal ini dulu", "Finish this problem first")); return; } // this question is over: it leads back to the next one
    if (!(await c.detour(skill, { ...d, ms: time.ms() }))) { if (input || ws) mountWorkAgain(); showStep(step); }
  }
  function mountWorkAgain() { ws?.destroy(); ws = undefined; mountWork(); }

  /** The answer key. From here on the question is spent: what follows is a fresh one. */
  function openTheKey() {
    if (phase === "work") { d.help = 6; m.key = true; if (m.card?.t === "ask") backToWork(); store(); phase = "spent"; close(); }
    if (!sol) { kind?.setDisabled(true); kind?.reveal(); store(); draw(); focusMain(page); return; }
    const fresh = phase === "spent" ? { label: L("Soal baru", "New problem"), run: () => void giveUp() } : undefined;
    over = openKey({ g: c.g, v, own, d, save: () => { if (phase === "spent") c.save({ ...d, ms: time.ms() }); }, fresh, learn: quiet ? undefined : (k) => void detour(k, Math.max(0, st?.findIndex((s) => s.k === k) ?? 0)), closed: () => { draw(); focusMain(page); } });
    draw();
  }
  const close = () => { kind?.setDisabled(true); ws?.setDisabled(true); input?.setDisabled(true); void dropBoard().then(() => { if (!dead) { still(); draw(); } }); };
  /** The field gives way to what was written in it. */
  function still() { if (!input) return; input.destroy(); input = undefined; const x = m.typed ?? d.lines.map((l) => l.x); work.replaceChildren(); render(html`<div class="was ${phase}">${mline(x.map((s, i) => `${((asked as InputVariant).l?.[i] ?? "").replace(/\$/g, "").replace(/^\s*=/, "")} ${s}`.trim()).join("\\quad ") || "\\text{–}")}${phase === "right" ? icon("check") : nothing}</div>`, work); fit(work); }

  // ---- ending ----
  const done = (out: "right" | "wrong" | "skip") => attempt({ q: a.q, v: n, item: v, skills: a.skills, mode: a.mode, labelled: a.labelled, ctx: c.s.id }, { ...d, ms: time.ms() }, { out, ...(ws ? { lines: d.lines.filter((l) => l.x) } : typed ? { typed: m.typed ?? d.lines.map((l) => l.x).filter(Boolean) } : { pick: d.value }) });
  async function right() {
    store(); phase = "busy"; d.first ??= "right"; pause.touch(); if (basic && !d.tries && !d.help && !m.rows) d.think = pause.longest(); d.tries++; m.typed = undefined;
    kind?.setDisabled(true); ws?.setDisabled(true); input?.setDisabled(true);
    const x = done("right"); time.stop();
    [moved] = await Promise.all([c.finish(x), dropBoard()]);
    if (dead) return;
    phase = "right"; m.card = undefined; still(); draw(); focusMain(page);
  }
  /** Without help there is one try. What was said stays until the student goes on, so that it can still be reported. */
  function lost() { store(); phase = "wrong"; c.save(d); kind?.setDisabled(true); kind?.reveal(); close(); draw(); focusMain(page); }
  async function giveUp() { const out = d.first ? "wrong" : "skip"; if (phase === "busy") return; phase = "busy"; time.stop(); await c.finish(done(out)); c.next(); }
  async function skip() { store(); if (phase === "busy") return; phase = "busy"; time.stop(); await dropBoard(); await c.finish(done(d.first ? "wrong" : "skip")); c.next(); }

  // ---- drawing ----
  const report = () => { m.flagged = m.card && "text" in m.card ? m.card.text : m.card?.t === "stop" ? m.card.said ?? "stop" : L("penilaian", "marking"); store(); draw(); snack(L("Laporan tersimpan", "Report saved")); };
  const flag = () => html`<md-icon-button class="flag" ?disabled=${!!m.flagged} aria-label=${L("Laporkan penilaian yang salah", "Report wrong feedback")} title=${L("Laporkan penilaian yang salah", "Report wrong feedback")} @click=${report}>${icon("flag")}</md-icon-button>`;
  const stopCard = (skill: string, step: number, said?: string) => html`<div class="card stop">${said ? html`<div class="row"><p class="body-l">${text(said)}</p>${flag()}</div>` : nothing}
    <p class="title-m">${L(`Latihan ${lower(nameOf(c.g, skill))} dulu?`, `Practise ${lower(nameOf(c.g, skill))} first?`)}</p>
    <div class="links"><md-filled-tonal-button @click=${() => void detour(skill, step)}>${L("Latihan 3 menit", "Practise for 3 minutes")}</md-filled-tonal-button><md-text-button @click=${() => showStep(step)}>${L("Tunjukkan langkah ini", "Show this step")}</md-text-button></div></div>`;
  const offerSteps = () => !!rowsOf.length && !m.rows && d.tries > 0 && !!input, stepsLink = () => (offerSteps() ? html`<md-text-button @click=${openSteps}>${L("Tulis langkah", "Write the steps")}</md-text-button>` : nothing), stepsButton = () => html`<md-filled-tonal-button @click=${openSteps}>${icon("add", "icon")}${L("Tulis langkah", "Write the steps")}</md-filled-tonal-button>`;
  function card(x: Card | undefined): unknown {
    if (!x) return nothing;
    switch (x.t) {
      case "back": return html`<p class="card back body-l">${icon("check")}<span>${L(`Kamu sudah melatih ${lower(nameOf(c.g, x.skill))}. Lanjutkan soalnya.`, `You have practised ${lower(nameOf(c.g, x.skill))}. Now finish the problem.`)}</span></p>`;
      case "say": return html`<div class="card"><div class="row"><p class="body-l">${text(x.text)}</p>${flag()}</div>${offerSteps() ? html`<div class="more">${stepsButton()}</div>` : nothing}</div>`;
      case "ok": return html`<div class="card row good">${icon("check")}<div>${mline(st![x.step].x)}<p class="body-l">${L("Berikutnya: ", "Next: ")}${lower(st![x.step + 1].d)}</p></div></div>`;
      case "ask": return html`<div class="card ask"><div class="row"><p class="body-l">${L("Belum tepat. Coba baris ini dulu: ", "Not quite. Try this line first: ")}${st![x.step].q ? text(st![x.step].q!) : lower(st![x.step].d)}</p><md-icon-button aria-label=${L("Lewati", "Skip")} title=${L("Lewati", "Skip")} @click=${() => backToWork()}>${icon("close")}</md-icon-button></div>${key}</div>`;
      case "stop": return stopCard(x.skill, x.step, x.said);
      case "alike": return html`<div class="card hint"><p class="label-l">${L("Soal serupa", "Similar problem")}</p><p class="body-l">${text(alike!.p)}</p>${mline(solution(alike!)!.at(-1)!.x)}<div class="links"><md-text-button @click=${openExample}>${L("Lihat langkahnya", "See the steps")}</md-text-button>${stepsLink()}</div></div>`;
      case "hint": return hintCard(x.level as Level, x.step, !!x.other);
    }
  }
  /** What was shown for this step stays, and a button says what comes next. */
  function hintCard(lv: Level, step: number, other: boolean) {
    const s = st?.[step], on = new Set(m.shown ?? [lv]), sk = skillAt(st, step, own), r = rules.get(sk), n = accepted().length, next = upNext();
    const links = [on.has(3) && r?.rule ? html`<md-text-button @click=${() => void lesson(sk)}>${L("Buka penjelasan", "Open the explanation")}</md-text-button>` : nothing, on.has(4) ? html`<md-text-button @click=${openExample}>${L("Contoh serupa", "Similar example")}</md-text-button>` : nothing, next ? nothing : stepsLink()];
    return html`<div class="card hint">
      ${step === 0 ? hints.slice(0, authored).map(h => html`<p class="body-l">${text(h)}</p>`) : nothing}
      ${other ? html`<p class="body-m">${L("Petunjuk ini memakai cara yang berbeda dari caramu.", "This hint uses a different method from yours.")}</p>` : nothing}
      ${on.has(1) && s ? html`<p class="body-l">${n && !other ? (n === 1 ? L("Baris 1 benar. ", "Line 1 is right. ") : L(`Baris 1 sampai ${n} benar. `, `Lines 1 to ${n} are right. `)) : nothing}${step || n ? L("Berikutnya: ", "Next: ") : L("Mulai dari: ", "Start with: ")}${text(lower(s.d))}.</p>` : nothing}
      ${on.has(2) && s?.q ? html`<p class="body-l">${text(s.q)}</p>` : nothing}
      ${on.has(3) ? (r?.rule ? rule(r.rule) : html`<p class="body-l">${text(r?.idea ?? s?.w ?? "")}</p>`) : nothing}
      ${on.has(5) && s ? html`<div>${on.has(1) ? nothing : html`<p class="body-m">${text(s.d)}</p>`}${mline(s.x)}</div>` : nothing}
      ${links.some((x) => x !== nothing) ? html`<div class="links">${links}</div>` : nothing}
      ${next ? html`<div class="more"><md-filled-tonal-button @click=${() => hint()}>${next}</md-filled-tonal-button>${stepsLink()}</div>` : nothing}</div>`;
  }
  /** The name of the next hint for the same step; empty when there is none, or the student has moved on. */
  function upNext(): string {
    const x = m.card; if (x?.t !== "hint" || where().step !== x.step) return "";
    if (moreHints(x.step)) return L("Petunjuk lagi", "Another hint");
    const lv = nextLevel(has(x.step), m.reached ?? 0);
    return lv === null ? L("Lihat kunci", "See the solution") : { 1: L("Petunjuk", "Hint"), 2: L("Petunjuk lagi", "Another hint"), 3: L("Lihat aturannya", "See the rule"), 4: L("Lihat contoh serupa", "See a similar example"), 5: L("Lihat jawaban langkah ini", "See the answer to this step") }[lv];
  }
  /** One short sentence about this answer; nothing when there is nothing to add. */
  function verdict(): string {
    const h = d.help as Help;
    if (!independent(h)) return L("Benar. Soal berikutnya coba tanpa bantuan.", "Right. Try the next one without help.");
    if (d.first === "wrong") return L("Benar setelah diperbaiki.", "Right after a correction.");
    return L("Benar.", "Right.");
  }
  function said() {
    const top = moved.find((x) => x.mastered), one = moved[0];
    if (phase === "right") return top
      ? html`<div class="won" role="status">${ring(top.wins, top.need, top.before, true)}<div><p class="title-l">${nameOf(c.g, top.skill)}</p><p class="body-l">${L("Sekarang kamu bisa", "You can do this now")}</p></div></div>`
      : html`<div class="row" role="status">${one ? ring(one.wins, one.need, one.before) : html`<span class="pv-yes">${icon("check")}</span>`}<p class="body-l">${verdict()}${v.msg ? html` ${text(v.msg)}` : nothing}</p></div>`;
    if (phase === "wrong") return html`<div class="row" role="status"><p class="body-l">${m.card?.t === "say" ? text(m.card.text) : html`${L("Belum tepat.", "Not quite.")}${!typed && v.msg ? html` ${text(v.msg)}` : nothing}`}</p>${flag()}</div>`;
    return !sol && v.msg ? html`<p class="body-l">${text(v.msg)}</p>` : nothing;
  }
  function draw() {
    if (dead) return;
    const menu: Item[] = [{ icon: "link", label: L("Salin tautan soal", "Copy link to the problem"), run: () => void copyLink(a.q, n) }];
    if (phase === "work" && !quiet) menu.push({ icon: "skip", label: L("Lewati soal ini", "Skip this problem"), run: () => void skip() });
    const helps = !quiet && (hints.length || st || rules.has(own) || alike), title = a.labelled ? nameOf(c.g, own) : quietTitle[a.mode]?.() ?? "";
    const tools = html`<div class="pv-tools">${quiet
      ? html`<md-text-button @click=${() => void skip()}>${L("Belum tahu", "I don't know yet")}</md-text-button><span class="sp"></span>`
      : html`${helps ? html`<md-text-button ?disabled=${m.card?.t === "hint" && !!upNext()} @click=${() => hint()}>${icon("bulb", "icon")}${L("Petunjuk", "Hint")}</md-text-button>` : nothing}<md-text-button @click=${stuck}>${L("Aku bingung", "I'm stuck")}</md-text-button><span class="sp"></span>${d.tries ? html`<md-text-button @click=${openTheKey}>${L("Kunci", "Solution")}</md-text-button>` : nothing}`}</div>`;
    const viewKey = sol ? { label: L("Lihat langkah", "See the steps"), run: openTheKey } : null;
    const rest = c.s.goal.t === "review" && a.mode === "review" ? model.due().length : 0;
    render(html`${bar(c, { title, why: a.why, menu, count, extra: rest ? html`<span class="label-l muted">${L(`Sisa ${rest}`, `${rest} left`)}</span>` : undefined })}
      <div class="prompt pinned ${sizeOf(v.p)}" tabindex="-1" id="prompt">${text(v.p)}${v.f ? html`<div class="figure">${svg(v.f)}</div>` : nothing}</div>
      <div class="pv-body" tabindex="-1">${plot ? plotEl : nothing}
        ${m.card?.t === "ask" && phase === "work" ? html`<div class="was">${mline((m.typed ?? []).map((s) => `${((v as InputVariant).l?.[0] ?? "").replace(/\$/g, "")} ${s}`.trim()).join("\\quad "))}</div>` : work}
        <div class="hear" role="status">${phase === "work" ? html`${card(m.card)}${offerSteps() && !["say", "hint", "alike"].includes(m.card?.t ?? "") ? html`<div class="offer">${stepsButton()}</div>` : nothing}` : nothing}</div></div>
      ${phase === "work" ? html`${tools}${kind ? dock({ label: L("Periksa", "Check"), run: answer, off: kind.value() == null }) : nothing}`
        : phase === "busy" ? html`<div class="pv-tools"></div>`
        : dock(phase === "spent" ? { label: L("Soal baru", "New problem"), run: () => void giveUp() } : { label: L("Lanjut", "Continue"), run: () => (phase === "wrong" ? void giveUp() : c.next()) }, viewKey, said())}`, page);
    fit(page);
  }

  // ---- start ----
  if (m.key) phase = "spent"; else if (quiet && d.first === "wrong") phase = "wrong";
  draw(); mountWork(phase === "work"); draw();
  if (phase !== "work") { kind?.setDisabled(true); if (phase === "wrong" || !sol) kind?.reveal(); ws?.setDisabled(true); void dropBoard(0); still(); draw(); if (phase === "spent" && sol) openTheKey(); else focusMain(page); }
  else if (m.card?.t === "ask") askLine(m.card.step);
  show();
  const off = [onEnter(() => { if (phase === "work") { if (kind) answer(); else refocus(); } else if (phase === "right") c.next(); else if (phase !== "busy") void giveUp(); }), onHide(store)];
  return { destroy() { dead = true; off.forEach((f) => f()); time.stop(); void over?.close(true); input?.destroy(); ws?.destroy(); kind?.destroy(); plot?.destroy(); } };
}
