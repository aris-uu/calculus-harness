// Tes awal: the adaptive first test, then short questions for speed (speed.ts). Answers are never marked right or wrong here: that is shown with the results.
import "@material/web/progress/circular-progress.js";
import "@material/web/ripple/ripple.js";
import "./probe.css";
import { html, nothing, render } from "lit";
import { isChoice, loadGraph, loadQuestion, probeNodes, type ChoiceVariant, type Variant } from "./data.ts";
import { Engine, rng } from "./engine.ts";
import { L } from "./i18n.ts";
import { icon } from "./icon.ts";
import { check, type InputVariant } from "./math.ts";
import type { mountMathInput as Mount } from "./mathinput.ts";
import { learner } from "./learn/model.ts";
import { quickMinutes } from "./length.ts";
import { goBack, noLoad, row, top as header } from "./parts.ts";
import { nextQuick } from "./speed.ts";
import { load, save, type Session } from "./store.ts";
import { rich, svg, text } from "./tex.ts";

/** Lets the browser paint before a heavy step. */
const painted = () => new Promise<void>((ok) => requestAnimationFrame(() => setTimeout(ok)));

/** Milliseconds since the start, without the time the app was in the background, and the longest pause between two keys or taps. */
function stopwatch() {
  let from = document.hidden ? 0 : performance.now(), sum = 0;
  const flip = () => { if (document.hidden) { if (from) sum += performance.now() - from; from = 0; } else from ||= performance.now(); };
  document.addEventListener("visibilitychange", flip);
  const now = () => sum + (from ? performance.now() - from : 0);
  let last = 0, most = 0;
  const touch = () => { const t = now(); most = Math.max(most, t - last); last = t; };
  return { touch, stop() { touch(); document.removeEventListener("visibilitychange", flip); return { ms: Math.max(1, Math.round(now())), think: Math.round(most) }; } };
}

type Sent = { out: "right" | "wrong" | "skip"; ms: number; think: number; typed?: string[]; choice?: number; passed?: string[]; tag?: string };

/** "lagi": 8 more questions after the end. "cepat": only the short questions, for a test finished before there were any. */
export async function show(root: HTMLElement, arg: string) {
  const old = load();
  if (old?.done && arg !== "lagi" && old.paced) { location.replace("#/hasil"); return; }
  let alive = true, cleanup = () => {};
  /** A fresh container per view: Lit keeps its state on the element it renders into. */
  const page = (cls = "") => { const d = document.createElement("div"); d.className = cls; root.replaceChildren(d); return d; };
  const [g, { mountMathInput }] = await Promise.all([loadGraph(), import("./mathinput.ts")]);
  const ses: Session = old ?? { seed: (Math.random() * 2 ** 31) | 0, started: Date.now(), events: [], done: false };
  const speedOnly = !!old?.done && arg !== "lagi";
  if (!speedOnly) ses.calc = 1; // an older run that is taken further goes on into calculus
  await painted();
  if (!alive) return;
  const E = speedOnly ? null! : new Engine(probeNodes(g, ses), g.combos, { seed: ses.seed + ses.events.length, events: ses.events });
  const from = ses.events.length;
  const more = !speedOnly && from > 0 && E.done();
  if (!speedOnly) { ses.done = more; save(ses); }
  let plots: typeof import("./plot.ts") | undefined;
  let shown = more || speedOnly ? 0 : E.progress();

  const finish = () => { ses.done = true; save(ses); if (more) location.replace("#/hasil"); else void speed(); };

  // ---- short questions, for speed ----

  const speed = async () => {
    cleanup(); cleanup = () => {};
    const l = await learner(g), pick = () => nextQuick(g, l.known, ses);
    if (!alive) return;
    const end = () => { ses.paced = 1; save(ses); location.replace(arg === "cepat" ? "#/keterampilan" : "#/hasil"); };
    const { left } = pick();
    if (!left) return end();
    shown = 0;
    const next = async () => {
      if (!alive) return;
      const { q, left } = pick(), n = ses.quick?.length ?? 0;
      if (!q) return end();
      const item = await loadQuestion(q).catch(() => undefined);
      if (!alive) return;
      if (!item) { cleanup(); cleanup = () => {}; render(noLoad(next), page("probe")); return; }
      shown = Math.max(shown, n / (n + left));
      const r = rng(ses.seed + n * 7919 + 13), v = Math.floor(r() * item.v.length);
      ask(item.v[v], r, ({ out, ms, think }) => { (ses.quick ??= []).push({ q, v, out, ms, think, t: Date.now() }); save(ses); return next(); });
    };
    render(html`<div class="go">${header({ cls: "w1", back: "#/" })}<div class="pg">
      <h1 class="wide">${L("Soal singkat", "Short questions")}</h1>
      <ul class="group">
        ${row({ start: icon("timer"), head: L(`Sekitar ${quickMinutes(left)} menit`, left > 5 ? `About ${quickMinutes(left)} minutes` : "About 1 minute") })}
        ${row({ start: icon("bolt"), head: L("Waktu berpikirmu dicatat", "Your thinking time is recorded") })}
        ${row({ start: icon("pause"), head: L("Bisa dilanjutkan nanti", "You can finish it later") })}
      </ul>
      <md-filled-button class="mid full" @click=${next}>${icon("play", "icon")}${ses.quick?.length ? L("Lanjutkan", "Continue") : L("Mulai", "Start")}</md-filled-button></div></div>`, page("probe"));
  };

  const turn = async () => {
    if (!alive) return;
    const over = more ? ses.events.length - from >= 8 : E.done();
    const c = over ? null : E.next();
    if (!c) return finish();
    const item = await loadQuestion(c.q.id).catch(() => undefined);
    if (item?.v.some((x) => x.g)) plots ??= await import("./plot.ts").catch(() => undefined);
    if (!item || (!plots && item.v.some((x) => x.g))) { if (alive) { cleanup(); cleanup = () => {}; render(noLoad(turn), page("probe")); } return; } // the answers so far are saved
    const r = rng(ses.seed + ses.events.length * 7919), v = Math.floor(r() * item.v.length);
    if (!alive) return;
    shown = Math.max(shown, more ? (ses.events.length - from) / 8 : E.progress());
    const q = item.v[v];
    ask(q, r, async ({ out, ms, think, tag, passed, typed, choice }) => {
      E.answer(c, out, tag || undefined, ms, passed);
      ses.events.push({ ...E.events.at(-1)!, v, item: q, ms, think, ...(typed ? { typed } : {}), ...(choice !== undefined ? { choice } : {}) });
      save(ses);
      await turn();
    });
  };

  const ask = (q: Variant, r: () => number, answered: (x: Sent) => Promise<void>) => {
    const time = stopwatch();
    let busy = false;
    const done = async (out: "right" | "wrong" | "skip", x: { typed?: string[]; choice?: number; passed?: string[]; tag?: string }) => {
      if (busy) return;
      busy = true;
      const took = time.stop();
      input?.setDisabled(true);
      await painted();
      await answered({ out, ...x, ...took });
    };
    let input: ReturnType<typeof Mount> | undefined;
    const top = html`<div class="bar">
      <md-icon-button aria-label=${L("Tutup", "Close")} title=${L("Tutup", "Close")} @click=${() => goBack("#/")}>${icon("close")}</md-icon-button>
      <div class="lin" role="progressbar" aria-label=${L("Kemajuan", "Progress")} aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(shown * 100)} style=${`--lin:${shown}`}><i></i></div></div>`;
    const body = (inner: unknown) => html`${top}<section class="q">
      <div class="prompt" id="prompt">${text(q.p)}</div>
      ${q.f ? html`<div class="figure">${svg(q.f)}</div>` : nothing}${q.g ? html`<div class="figure plot"></div>` : nothing}${inner}</section>`;
    cleanup(); cleanup = () => {}; // only now: the old keyboard stays until the new one is ready
    const view = page("probe");
    let plot: { destroy(): void } | undefined;
    const draw = () => { if (q.g) plot = plots!.mountPlot(view.querySelector<HTMLElement>(".plot")!, q.g); }; // before the answer field gets the focus: it scrolls into view above the keyboard
    if (isChoice(q)) choice(q, view, body, done, r, () => plot?.destroy(), time.touch), draw();
    else {
      render(html`${body(html`<div class="answer"></div>
        <div class="acts-row"><md-text-button @click=${() => done("skip", {})}>${L("Belum tahu", "I don't know")}</md-text-button></div>`)}`, view);
      draw();
      const submit = () => {
        const typed = input!.values(), res = check(q as InputVariant, typed);
        if (res.kind === "nudge") return input!.nudge(res.field, res.code);
        done(res.kind, { typed, ...(res.kind === "wrong" ? { tag: res.tag, passed: res.passed } : {}) });
      };
      input = mountMathInput(view.querySelector<HTMLElement>(".answer")!, q as InputVariant, { onSubmit: submit, onChange: time.touch });
      cleanup = () => { input!.destroy(); plot?.destroy(); };
      input.focus();
      if (plot) requestAnimationFrame(() => view.querySelector(".answer")!.firstElementChild?.scrollIntoView({ block: "nearest" }));
    }
  };

  const choice = (q: ChoiceVariant, view: HTMLElement, body: (x: unknown) => unknown, done: (o: "right" | "wrong" | "skip", x: { choice?: number; passed?: string[]; tag?: string }) => void, r: () => number, end: () => void, touch: () => void) => {
    const order = q.o.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    let sel = -1;
    const send = () => { if (sel >= 0) done(sel === 0 ? "right" : "wrong", { choice: sel, tag: q.t?.[sel] }); };
    const pick = (i: number, focus = false) => { sel = i; touch(); draw(); if (focus) view.querySelector<HTMLElement>('[aria-checked="true"]')?.focus(); };
    const key = (e: KeyboardEvent) => {
      const at = order.indexOf(sel);
      if (/^[1-9]$/.test(e.key) && +e.key <= order.length) pick(order[+e.key - 1], true);
      else if (e.key === "Enter" && sel >= 0 && !(e.target as HTMLElement).closest?.("md-text-button, md-icon-button, md-filled-button")) { e.preventDefault(); send(); }
      else if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(e.key)) { e.preventDefault(); const d = /Down|Right/.test(e.key) ? 1 : -1; pick(order[(at + d + order.length + (at < 0 && d < 0 ? 1 : 0)) % order.length], true); }
    };
    const draw = () => render(html`${body(html`
      <div class="opts ${q.o[0].startsWith("<svg") ? "figs" : ""}" role="radiogroup" aria-labelledby="prompt">
        ${order.map((i, k) => html`<button class="opt" role="radio" aria-checked=${sel === i} tabindex=${sel === i || (sel < 0 && !k) ? 0 : -1} @click=${() => pick(i)}><md-ripple></md-ripple><span>${rich(q.o[i])}</span></button>`)}
      </div>
      <div class="acts-row"><md-text-button @click=${() => done("skip", {})}>${L("Belum tahu", "I don't know")}</md-text-button>
        <md-filled-button ?disabled=${sel < 0} @click=${send}>${L("Jawab", "Answer")}</md-filled-button></div>`)}`, view);
    draw();
    addEventListener("keydown", key);
    cleanup = () => { removeEventListener("keydown", key); end(); };
  };
  if (speedOnly) void speed(); else void turn();
  return () => { alive = false; cleanup(); };
}
