// Learning before practising: the explanation, the worked example one step at a time, and the same kind of problem with steps left blank.
import { html, nothing, render } from "lit";
import { askable, attempt, checkBoxes, checkStep, draft0, skillAt, stepQuestion } from "./coach.ts";
import { isInput, isTrick, loadLesson, loadQuestion, type Graph, type Lesson, type Question } from "./data.ts";
import type { FilmView } from "./film/film.ts";
import { icon } from "./icon.ts";
import { L } from "./i18n.ts";
import * as log from "./learn/log.ts";
import { learner } from "./learn/model.ts";
import type { Activity, Draft } from "./learn/types.ts";
import type { InputVariant } from "./math.ts";
import type { MathInput } from "./mathinput.ts";
import { secs } from "./parts.ts";
import type { PlotView } from "./plot.ts";
import { bar, copyLink, dock, dropBoard, fit, focusMain, mline, nameOf, rule, onEnter, onHide, pauses, sheet, stopwatch, type Ctx, type Sheet, type View } from "./playerui.ts";
import { stepList } from "./solution.ts";
import { rich, svg, text } from "./tex.ts";

const teach = (l: Lesson, plot: HTMLElement | null) => html`
  <p class="pv-idea">${text(l.idea)}</p>
  ${l.rule ? rule(l.rule) : nothing}
  ${plot ? plot : l.f ? html`<div class="figure">${svg(l.f)}</div>` : nothing}
  ${l.trap ? html`<div class="pv-trap">${icon("warn")}<p class="body-l"><span class="sr">${L("Sering salah: ", "Common mistake: ")}</span>${text(l.trap)}</p></div>` : nothing}`;
async function plotFor(l: Lesson): Promise<{ el: HTMLElement; view: PlotView } | null> {
  if (!l.g) return null;
  const el = document.createElement("div"); el.className = "figure plot";
  return { el, view: (await import("./plot.ts")).mountPlot(el, l.g) };
}
/** The explanation, looked up from inside a problem. */
export async function openLesson(g: Graph, skill: string, closed: () => void): Promise<Sheet> {
  const l = await loadLesson(skill), p = await plotFor(l);
  return sheet(nameOf(g, skill), () => ({ body: html`<div class="teach">${teach(l, p?.el ?? null)}</div>` }), { enter: () => {}, closed: () => { p?.view.destroy(); closed(); } });
}

export async function mountLearn(page: HTMLElement, a: Extract<Activity, { t: "learn" }>, d0: Draft | undefined, c: Ctx): Promise<View> {
  const l = await loadLesson(a.skill), ex: Question | undefined = await loadQuestion(l.ex).catch(() => undefined), v = ex?.v[0], st = v?.st;
  const d = structuredClone(d0 ?? draft0()), open = new Set<number>(), plot = await plotFor(l), time = stopwatch(d.ms);
  const store = () => { d.ms = time.ms(); c.save(d); };
  const trick = isTrick(c.g.byId.get(a.skill));
  const made = v ? (await import("./film/tricks.ts")).film(l.ex, v) : undefined, host = document.createElement("div");
  let busy = false, dead = false, mounting = false, film: FilmView | undefined;
  if (made && trick) d.at = 1;
  const known = () => c.test(a.skill);
  const end = async () => { if (busy) return; busy = true; time.stop(); await c.pass(time.ms()); c.next(); };
  const go = () => {
    if (made) { if (!d.at) { d.at = 1; store(); draw(); } else if (!film) return; else if (film.at < film.last) film.next(); else void end(); return; }
    if (!d.at) { if (!st) return void end(); d.at = 1; d.steps = Math.max(1, d.steps); store(); draw(); page.querySelector(".pv-body")!.scrollTop = 0; }
    else if (d.steps < st!.length) { d.steps++; store(); draw(); page.querySelector(".step.last")?.scrollIntoView({ block: "center", behavior: "smooth" }); }
    else void end();
  };
  const drawFilm = () => {
    const at = film?.at ?? 0, n = made!.steps.length, plain = c.s.open.length > 0 || c.s.goal.t === "test";
    render(html`${bar(c, { title: nameOf(c.g, a.skill), why: a.why, menu: [...(d.at ? [{ icon: "info" as const, label: L("Penjelasan", "Explanation"), run: () => { d.at = 0; store(); draw(); } }] : []), ...(plain ? [] : [{ icon: "check" as const, label: L("Aku sudah bisa", "I can do this"), run: known }])] })}
      <div class="pv-body" tabindex="-1">${d.at ? html`<section class="pv-film" aria-label=${L("Contoh", "Example")}><div class="prompt">${text(v!.p)}</div>${host}
          <div class="moves"><md-icon-button aria-label=${L("Mundur satu langkah", "Back one step")} title=${L("Mundur satu langkah", "Back one step")} ?disabled=${!at} @click=${() => film?.back()}>${icon("left")}</md-icon-button>
            <span class="dots" role="img" aria-label=${L(`Langkah ${at + 1} dari ${n}`, `Step ${at + 1} of ${n}`)}>${made!.steps.map((_, i) => html`<i class=${i === at ? "on" : i < at ? "past" : ""}></i>`)}</span>
            <md-icon-button aria-label=${L("Ulangi langkah ini", "Replay this step")} title=${L("Ulangi langkah ini", "Replay this step")} ?disabled=${!at} @click=${() => film?.replay()}>${icon("restart")}</md-icon-button></div></section>`
        : html`<section class="teach" aria-label=${L("Penjelasan", "Explanation")}>${teach(l, plot?.el ?? null)}</section>`}</div>
      ${dock({ label: !d.at ? (trick ? L("Kembali ke contoh", "Back to the example") : L("Lihat contoh", "See an example")) : at < n - 1 ? L("Langkah berikutnya", "Next step") : L("Coba sendiri", "Try it yourself"), run: go }, null)}`, page);
    fit(page);
    if (made && d.at === 1 && !film && !mounting) {
      mounting = true;
      void import("./film/film.ts").then(async m => {
        if (!dead && d.at === 1) {
          const x = await m.mountFilm(host, made, { steps: true, changed: () => { if (!dead && film) draw(); } });
          if (dead) x.destroy();
          else { film = x; draw(); }
        }
        mounting = false;
      });
    }
  };
  const draw = () => {
    if (made) return drawFilm();
    const deep = c.s.open.length > 0, last = !st || (d.at === 1 && d.steps >= st.length);
    render(html`${bar(c, { title: nameOf(c.g, a.skill), why: a.why })}
      <div class="pv-body" tabindex="-1">${!d.at
        ? html`<section class="teach" aria-label=${L("Penjelasan", "Explanation")}>${teach(l, plot?.el ?? null)}</section>`
        : html`<section class="pv-example" aria-label=${L("Contoh", "Example")}><div class="prompt">${text(v!.p)}</div>${v!.f ? html`<div class="figure">${svg(v!.f)}</div>` : nothing}
            ${stepList(st!, { upto: d.steps, open, g: c.g, own: a.skill, toggle: (i) => { open.has(i) ? open.delete(i) : open.add(i); draw(); } })}</section>`}</div>
      ${dock({ label: !d.at ? (st ? L("Lihat contoh", "See an example") : L("Lanjut", "Continue")) : last ? L("Lanjut", "Continue") : L("Langkah berikutnya", "Next step"), run: go },
        d.at ? { label: L("Penjelasan", "Explanation"), run: () => { d.at = 0; store(); draw(); } } : deep || c.s.goal.t === "test" ? null : { label: L("Aku sudah bisa", "I can do this"), run: known })}`, page);
    fit(page);
  };
  draw(); focusMain(page);
  const off = [onEnter(go), onHide(store)];
  return { destroy() { dead = true; off.forEach((f) => f()); film?.destroy(); plot?.view.destroy(); time.stop(); } };
}

/** The solution with some lines left for the student, one after another. d.steps: the step they are at. */
export async function mountGuided(page: HTMLElement, a: Extract<Activity, { t: "guided" }>, d0: Draft | undefined, c: Ctx): Promise<View> {
  const [q, { mountMathInput }] = await Promise.all([loadQuestion(a.q), import("./mathinput.ts")]);
  // at: the steps of the solution that are shown; st: those steps
  const n = a.v % q.v.length, v = q.v[n], at = (v.st ?? []).flatMap((_, i) => (a.drop?.includes(i) ? [] : [i])), st = at.map((i) => v.st![i]), d = structuredClone(d0 ?? draft0()), given = a.supplied ?? [];
  const blank = (i: number) => a.blanks.includes(at[i]) && askable(st[i]) && !given.includes(st[i].k ?? "");
  const open = new Set<number>(), time = stopwatch(d.ms), pause = pauses(time), slot = document.createElement("div");
  const got = (d.value ??= { ok: [], shown: [] }) as { ok: number[]; shown: number[] };
  let input: MathInput | undefined, said = "", done = false, dead = false;
  slot.className = "slot";
  /** Thinking time of the steps that were right at once, and the skills among them that took far too long. */
  const took = new Map<number, number>(), late: string[] = [];
  let whole = !d0?.ms; // a step seen before the page was left has no fair time
  const store = () => { d.ms = time.ms(); if (input) d.lines = input.values().map((x) => ({ l: "", x })); c.save(d); };
  /** To the next blank; what is given in between appears on the way. */
  const go = async (fresh = true) => {
    while (d.steps < st.length && !blank(d.steps)) d.steps++;
    if (fresh) { d.lines = []; said = ""; }
    if (d.steps >= st.length) return end();
    const i = d.steps, sq = stepQuestion(v, st, i);
    slot.replaceChildren(); draw(); const old = input; // a field must be in the document before it is set up
    input = mountMathInput(slot, sq as InputVariant, { shape: st[i].b, onSubmit: () => answer(sq), onChange: () => { pause.touch(); store(); } });
    old?.destroy(); pause.reset();
    if (d.lines[0]?.x) fill(slot, d.lines.map((l) => l.x));
    store(); draw(); input.focus(0);
    requestAnimationFrame(() => page.querySelector(".step.now")?.scrollIntoView({ block: "center", behavior: "smooth" }));
  };
  const answer = (sq: InputVariant) => {
    const typed = input!.values(), i = d.steps, boxes = st[i].ba ? checkBoxes(st[i], typed, v.p) : undefined, r = boxes ?? checkStep(sq, typed);
    if (r.kind === "nudge") return input!.nudge(r.field, r.code);
    d.tries++;
    if (r.kind === "right") {
      pause.touch();
      if (whole && !d.more?.missed?.[i]) { const ms = Math.round(pause.longest()); took.set(i, ms); (d.pace ??= []).push([skillAt(st, i, a.skill), ms]); }
      whole = true; got.ok.push(i); d.steps++; void go(); return; }
    d.first = "wrong"; (d.failed ??= []).push(skillAt(st, i, a.skill));
    const more = (d.more ??= {}), miss = (more.missed ??= {}); miss[i] = (miss[i] ?? 0) + 1;
    if (miss[i] >= 2) return give();
    if (boxes?.kind === "wrong") {
      said = boxes.got ? L(`$${boxes.got[0]}$ itu $${boxes.got[1]}$. Yang dicari $${boxes.want}$.`, `$${boxes.got[0]}$ is $${boxes.got[1]}$. You need $${boxes.want}$.`) : `${L("Belum tepat.", "Not quite.")} ${st[i].w ?? ""}`;
      store(); draw(); input!.mark(boxes.bad); return;
    }
    said = sq.bad?.find(([w]) => checkStep({ ...sq, a: [w], bad: [], form: "any" }, typed).kind === "right")?.[2] ?? (st[i].w ? `${L("Belum tepat.", "Not quite.")} ${st[i].w}` : L("Belum tepat.", "Not quite."));
    store(); draw();
  };
  /** Shows this step and goes on. */
  const give = () => { const i = d.steps; whole = true; got.shown.push(i); open.add(i); d.first ??= "wrong"; d.help = 5; d.steps++; void go(); };
  const end = async () => {
    if (done) return; done = true; time.stop(); d.ms = time.ms();
    await dropBoard(); input?.destroy(); input = undefined;
    await c.finish(attempt({ q: a.q, v: n, item: v, skills: [a.skill], mode: "guided", labelled: true, ctx: c.s.id }, d, { out: got.shown.length ? "wrong" : "right" }));
    const m = await learner(c.g);
    if ((log.profile().minutes ?? 25) >= 10) late.push(...new Set((d.pace ?? []).map(([k]) => k).filter((k) => { const f = m.fluency(k); return f?.slow && f.state === "can"; })));
    if (dead) return; draw(); page.querySelector(".pv-body")!.scrollTo({ top: 1e5, behavior: "smooth" }); focusMain(page);
  };
  const draw = () => {
    render(html`${bar(c, { title: nameOf(c.g, a.skill), why: a.why, menu: [{ icon: "link", label: L("Salin tautan soal", "Copy link to the problem"), run: () => void copyLink(a.q, n) }] })}
      <div class="prompt pinned">${text(v.p)}${v.f ? html`<div class="figure">${rich(v.f)}</div>` : nothing}</div>
      <div class="pv-body" tabindex="-1">${stepList(st, { upto: st.length, open, g: c.g, own: a.skill, toggle: (i) => { open.has(i) ? open.delete(i) : open.add(i); draw(); },
        end: (i) => (done && took.has(i) ? html`<span class="took label-l ${late.includes(skillAt(st, i, a.skill)) ? "late" : ""}">${secs(took.get(i)!)}</span>` : undefined),
        state: (i) => (i < d.steps ? (got.ok.includes(i) ? "ok" : got.shown.includes(i) ? "shown" : "") : i === d.steps ? "now" : "later"),
        line: (i) => (i < d.steps ? undefined : i > d.steps ? !blank(i) ? html`<span></span>` : html`<span class="gap" aria-label=${L("belum diisi", "still blank")}></span>`
          : html`${st[i].q ? html`<p class="body-l asks">${text(st[i].q!)}</p>` : nothing}${slot}<div class="hear" role="status">${said ? html`<p class="said body-l">${text(said)}</p>` : nothing}</div>`) })}</div>
      ${done ? dock({ label: L("Lanjut", "Continue"), run: () => c.next() }, null, late.length ? html`<div class="row"><span class="pv-bolt">${icon("bolt")}</span><p class="body-l">${L(`${nameOf(c.g, late[0])} masuk pemanasan besok.`, `${nameOf(c.g, late[0])} is in tomorrow's warm-up.`)}</p></div>` : undefined) : html`<div class="pv-tools"><md-text-button @click=${give}>${L("Tunjukkan langkah ini", "Show this step")}</md-text-button></div>`}`, page);
    fit(page);
  };
  draw(); await go(false);
  const off = [onEnter(() => { if (done) c.next(); else input?.focus(); }), onHide(store)];
  return { destroy() { dead = true; off.forEach((f) => f()); time.stop(); input?.destroy(); } };
}

/** Puts earlier work back into the fields. */
export function fill(host: HTMLElement, values: string[]) {
  host.querySelectorAll<HTMLElement & { setValue(s: string, o?: object): void }>("math-field").forEach((f, i) => { if (values[i]) f.setValue(values[i], { silenceNotifications: true }); });
}
