// A warm-up: short questions of basic skills, one after another. A right answer moves on by itself; at the end stands how long each skill took to think of.
import { html, nothing, render } from "lit";
import { key } from "./answers.ts";
import { attempt, draft0, response, seedOf } from "./coach.ts";
import { isInput, loadQuestion } from "./data.ts";
import { icon } from "./icon.ts";
import { L } from "./i18n.ts";
import type { KindView } from "./kinds/index.ts";
import * as log from "./learn/log.ts";
import { learner } from "./learn/model.ts";
import { warmth } from "./learn/plan.ts";
import type { Activity, Attempt, Draft } from "./learn/types.ts";
import { check } from "./math.ts";
import type { MathInput } from "./mathinput.ts";
import { cookieShape, fluencyMark, goBack, mark, row, seconds } from "./parts.ts";
import { bar, dock, dropBoard, fit, focusMain, lower, nameOf, onEnter, onHide, pauses, snack, stopwatch, type Ctx, type View } from "./playerui.ts";
import { sizeOf } from "./problem.ts";
import { svg, text } from "./tex.ts";
import "./warm.css";

const NEXT = 800; // ms a right answer stays on the screen
const mine = (c: Ctx) => log.attempts().filter((a) => a.mode === "warm" && a.ctx === c.s.id);
const label = () => L("Pemanasan", "Warm-up");

export async function mountWarm(page: HTMLElement, a: Extract<Activity, { t: "problem" }>, d0: Draft | undefined, c: Ctx): Promise<View> {
  const q = await loadQuestion(a.q), n = a.v % q.v.length, v = q.v[n], skill = a.skills[0], typed = isInput(v);
  const [fields, kinds] = await Promise.all([typed ? import("./mathinput.ts") : null, typed ? null : import("./kinds/index.ts")]);
  const d = structuredClone(d0 ?? draft0()), time = stopwatch(d.ms), pause = pauses(time), again = d.ms > 1000; // opened before: the thinking was done then
  const missed = mine(c).some((x) => x.skills[0] === skill && x.first !== "right"), share = warmth(c.s);
  const work = document.createElement("div"); work.className = "work";
  let phase: "work" | "right" | "wrong" = d.first ? "wrong" : "work", dead = false, input: MathInput | undefined, kind: KindView | undefined, timer = 0;

  const store = () => { d.ms = time.ms(); if (input) d.lines = input.values().map((x) => ({ l: "", x })); if (kind) d.value = kind.value() ?? undefined; if (phase !== "right") c.save(d); };
  const changed = () => { pause.touch(); store(); };
  const done = (out: "right" | "wrong" | "skip"): Attempt => attempt({ q: a.q, v: n, item: v, skills: a.skills, mode: "warm", labelled: false, ctx: c.s.id }, d, { out, ...(typed ? { typed: d.lines.map((l) => l.x).filter(Boolean) } : { pick: d.value }) });
  const answer = () => {
    if (phase !== "work") return;
    if (input) {
      const x = input.values(), r = check(v as never, x);
      if (r.kind === "nudge") return input.nudge(r.field, r.code);
      if (r.kind === "right") return void right();
      const b = response(v as never, x);
      return lost("wrong", b?.msg ?? r.msg, b?.tag ?? r.tag);
    }
    const x = kind!.value(); if (x == null) return;
    const r = kinds!.checkKind(q.kind, v, x);
    r.out === "right" ? void right() : lost("wrong", r.msg, r.tag);
  };
  const stop = () => { pause.touch(); if (!again) d.think = pause.longest(); store(); time.stop(); d.tries = 1; input?.setDisabled(true); kind?.setDisabled(true); };
  async function right() {
    stop(); phase = "right"; d.first = "right"; draw();
    const x = done("right");
    await Promise.all([c.finish(x), new Promise((f) => { timer = window.setTimeout(f, NEXT); })]);
    if (!dead) c.next();
  }
  /** Stays until the student goes on, so that the answer can be read. */
  function lost(out: "wrong" | "skip", msg?: string, tag?: string) {
    stop(); phase = "wrong"; d.first = "wrong"; if (out === "skip") d.tries = 0; d.more = { ...(tag ? { tag } : {}), ...(msg ? { card: { t: "say", text: msg, known: true } } : {}) };
    kind?.reveal(); c.save(d); void dropBoard().then(() => { if (!dead) draw(); }); draw(); focusMain(page);
  }
  const skipped = () => !d.tries;
  let going = false;
  const on = async () => { if (going) return; going = true; if (skipped()) d.first = undefined; await c.finish(done(skipped() ? "skip" : "wrong")); if (!dead) c.next(); };

  const draw = () => {
    if (dead) return;
    const msg = d.more?.card?.t === "say" ? d.more.card.text : "";
    const said = html`<div class="fixed" role="status"><div class="line"><p class="title-m">${skipped() ? L("Jawabannya", "The answer") : L("Belum tepat", "Not quite")}</p>
        <md-icon-button class="flag" ?disabled=${!!d.more?.flagged} aria-label=${L("Laporkan penilaian yang salah", "Report wrong feedback")} title=${L("Laporkan penilaian yang salah", "Report wrong feedback")} @click=${() => { d.more!.flagged = msg || L("penilaian", "marking"); c.save(d); draw(); snack(L("Laporan tersimpan", "Report saved")); }}>${icon("flag")}</md-icon-button></div>
      ${msg ? html`<p class="body-l">${text(msg)}</p>` : nothing}<div class="key body-l">${skipped() ? nothing : L("Jawabannya", "The answer is")} ${key(v)}</div>
      ${missed ? html`<p class="later body-l">${icon("book")}<span>${L(`${nameOf(c.g, skill)} kamu pelajari lagi besok.`, `You'll learn ${lower(nameOf(c.g, skill))} again tomorrow.`)}</span></p>` : nothing}</div>`;
    render(html`${bar({ ...c, progress: () => share } as Ctx, { title: label(), why: a.why })}
      <div class="prompt pinned ${sizeOf(v.p)}">${text(v.p)}${v.f ? html`<div class="figure">${svg(v.f)}</div>` : nothing}</div>
      <div class="pv-body warm ${phase}" tabindex="-1">${work}<span class="sr" role="status">${phase === "right" ? L("Benar", "Right") : ""}</span></div>
      ${phase === "wrong" ? dock({ label: L("Lanjut", "Continue"), run: () => void on() }, null, said)
        : html`<div class="pv-tools">${phase === "work" ? html`<md-text-button @click=${() => lost("skip")}>${L("Belum tahu", "I don't know yet")}</md-text-button>` : nothing}</div>`}`, page);
    fit(page);
  };
  draw();
  if (typed) {
    input = fields!.mountMathInput(work, v, { onSubmit: answer, onChange: changed });
    work.querySelectorAll<HTMLElement & { setValue(s: string, o?: object): void }>("math-field").forEach((f, i) => { if (d.lines[i]?.x) f.setValue(d.lines[i].x, { silenceNotifications: true }); });
    if (phase === "work") input.focus(0);
  } else {
    kind = kinds!.mountKind(work, q.kind, v, { seed: seedOf(a.q), instant: true, onChange: changed, onSubmit: answer });
    if (d.value !== undefined) kind.set(d.value);
  }
  if (phase === "wrong") { input?.setDisabled(true); kind?.reveal(); void dropBoard(0); focusMain(page); }
  const off = [onEnter(() => { if (phase === "wrong") void on(); else input?.focus(); }), onHide(store)];
  return { destroy() { dead = true; clearTimeout(timer); off.forEach((f) => f()); time.stop(); input?.destroy(); kind?.destroy(); } };
}

/** How it went: what was right, and the thinking time of each skill next to the last time. */
export async function mountWarmed(page: HTMLElement, a: Extract<Activity, { t: "warmed" }>, c: Ctx): Promise<View> {
  const l = await learner(c.g), all = mine(c), right = all.filter((x) => x.first === "right").length, next = c.s.queue?.[1]?.skills[0], to = next && c.s.queue![1].kind !== "mix" && c.s.queue![1].kind !== "review" ? nameOf(c.g, next) : "";
  const line = (k: string) => {
    const own = all.filter((x) => x.skills[0] === k), out = own.filter((x) => x.first !== "right").length > 1, f = l.fluency(k)!;
    const today = f.days.at(-1), last = f.days.at(-2), first = f.state === "fluent" && f.days.filter((d) => d.quick).length === 2 && today?.quick;
    return row({ start: out ? mark("learning", l.mastery(k)) : fluencyMark(f.state), head: nameOf(c.g, k), sub: out ? L("Dipelajari lagi besok", "Learn again tomorrow") : first ? L("Sekarang lancar", "Fluent now") : f.state === "fluent" ? L("Lancar", "Fluent") : f.slow ? L("Masih lambat", "Still slow") : today?.quick ? L("Cepat · 1/2 hari menuju lancar", "Quick · 1/2 days to fluent") : L("Bisa", "Can do"),
      end: out || !today ? undefined : seconds(today.ms, last?.ms) });
  };
  let busy = false;
  const on = async () => { if (busy) return; busy = true; const goal = c.s.goal; await c.pass(0); if (goal.t === "warm") goBack(`#/materi/${goal.id}`); else c.next(); };
  const name = to && to.length <= 26 ? L(`Lanjut ke ${lower(to)}`, `On to ${lower(to)}`) : next ? L("Lanjut", "Continue") : L("Selesai", "Done");
  const timed = a.skills.filter((k) => all.some((x) => x.skills[0] === k));
  render(html`${bar({ ...c, progress: () => 1 } as Ctx, { title: label() })}
    <div class="pv-body warmed" tabindex="-1"><div class="shape">${cookieShape}${icon("bolt")}</div>
      <h2 class="wide">${L(`${right} dari ${all.length} benar`, `${right} of ${all.length} right`)}</h2>
      <section><h3 class="sec">${L("Waktu berpikir", "Thinking time")}</h3><ul class="group">${timed.map(line)}</ul></section></div>
    ${dock({ label: name, run: () => void on() })}`, page);
  focusMain(page);
  return { destroy: onEnter(() => void on()) };
}
