// Tes awal: the adaptive first test. Answers are never marked right or wrong here: that is shown with the results.
import "@material/web/progress/circular-progress.js";
import "@material/web/ripple/ripple.js";
import "./probe.css";
import { html, nothing, render } from "lit";
import { isChoice, loadGraph, loadQuestion, probeNodes, type ChoiceVariant, type Variant } from "./data.ts";
import { Engine, rng, type Pick } from "./engine.ts";
import { L } from "./i18n.ts";
import { icon } from "./icon.ts";
import { check, type InputVariant } from "./math.ts";
import type { mountMathInput as Mount } from "./mathinput.ts";
import { goBack, noLoad } from "./parts.ts";
import { load, save, type Session } from "./store.ts";
import { rich, svg, text } from "./tex.ts";

/** Lets the browser paint before a heavy step. */
const painted = () => new Promise<void>((ok) => requestAnimationFrame(() => setTimeout(ok)));

/** Milliseconds since the start, without the time the app was in the background. Call once to stop. */
function stopwatch() {
  let from = document.hidden ? 0 : performance.now(), sum = 0;
  const flip = () => { if (document.hidden) { if (from) sum += performance.now() - from; from = 0; } else from ||= performance.now(); };
  document.addEventListener("visibilitychange", flip);
  return () => { document.removeEventListener("visibilitychange", flip); return Math.max(1, Math.round(sum + (from ? performance.now() - from : 0))); };
}

/** "lagi": 8 more questions after the end. */
export async function show(root: HTMLElement, arg: string) {
  const old = load();
  if (old?.done && arg !== "lagi") { location.replace("#/hasil"); return; }
  let alive = true, cleanup = () => {};
  /** A fresh container per view: Lit keeps its state on the element it renders into. */
  const page = (cls = "") => { const d = document.createElement("div"); d.className = cls; root.replaceChildren(d); return d; };
  const [g, { mountMathInput }] = await Promise.all([loadGraph(), import("./mathinput.ts")]);
  const ses: Session = old ?? { seed: (Math.random() * 2 ** 31) | 0, started: Date.now(), events: [], done: false };
  ses.calc = 1; // an older run that is taken further goes on into calculus
  await painted();
  const E = new Engine(probeNodes(g, ses), g.combos, { seed: ses.seed + ses.events.length, events: ses.events });
  const from = ses.events.length;
  const more = from > 0 && E.done();
  ses.done = more; save(ses);
  let plots: typeof import("./plot.ts") | undefined;
  let shown = more ? 0 : E.progress();

  const finish = () => { ses.done = true; save(ses); location.replace("#/hasil"); };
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
    ask(c, item.v[v], v, r);
  };

  const ask = (c: Pick, q: Variant, v: number, r: () => number) => {
    const time = stopwatch();
    let busy = false;
    const done = async (out: "right" | "wrong" | "skip", x: { typed?: string[]; choice?: number; tag?: string }) => {
      if (busy) return;
      busy = true;
      const ms = time();
      input?.setDisabled(true);
      await painted();
      E.answer(c, out, x.tag || undefined, ms);
      ses.events.push({ ...E.events.at(-1)!, v, item: q, ms, ...(x.typed ? { typed: x.typed } : {}), ...(x.choice !== undefined ? { choice: x.choice } : {}) });
      save(ses);
      await turn();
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
    if (isChoice(q)) choice(q, view, body, done, r, () => plot?.destroy()), draw();
    else {
      render(html`${body(html`<div class="answer"></div>
        <div class="acts-row"><md-text-button @click=${() => done("skip", {})}>${L("Belum tahu", "I don't know")}</md-text-button></div>`)}`, view);
      draw();
      const submit = () => {
        const typed = input!.values(), res = check(q as InputVariant, typed);
        if (res.kind === "nudge") return input!.nudge(res.field, res.code);
        done(res.kind, { typed, tag: res.kind === "wrong" ? res.tag : "" });
      };
      input = mountMathInput(view.querySelector<HTMLElement>(".answer")!, q as InputVariant, { onSubmit: submit });
      cleanup = () => { input!.destroy(); plot?.destroy(); };
      input.focus();
      if (plot) requestAnimationFrame(() => view.querySelector(".answer")!.firstElementChild?.scrollIntoView({ block: "nearest" }));
    }
  };

  const choice = (q: ChoiceVariant, view: HTMLElement, body: (x: unknown) => unknown, done: (o: "right" | "wrong" | "skip", x: { choice?: number; tag?: string }) => void, r: () => number, end: () => void) => {
    const order = q.o.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    let sel = -1;
    const send = () => { if (sel >= 0) done(sel === 0 ? "right" : "wrong", { choice: sel, tag: q.t?.[sel] }); };
    const pick = (i: number, focus = false) => { sel = i; draw(); if (focus) view.querySelector<HTMLElement>('[aria-checked="true"]')?.focus(); };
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
  turn();
  return () => { alive = false; cleanup(); };
}
