// Start screen and the probe itself. Answers are never marked right or wrong here: that is shown with the results.
import "@material/web/progress/linear-progress.js";
import "@material/web/progress/circular-progress.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/ripple/ripple.js";
import "@material/web/textfield/outlined-text-field.js";
import "@material/web/button/outlined-button.js";
import "@material/web/dialog/dialog.js";
import type { MdDialog } from "@material/web/dialog/dialog.js";
import type { MdOutlinedTextField } from "@material/web/textfield/outlined-text-field.js";
import "./probe.css";
import { html, nothing, render } from "lit";
import { isChoice, loadGraph, loadQuestion, probeNodes, type ChoiceVariant, type Variant } from "./data.ts";
import { Engine, rng, type Pick } from "./engine.ts";
import { googleLogo, icon, microsoftLogo } from "./icon.ts";
import { check, type InputVariant } from "./math.ts";
import type { mountMathInput as Mount } from "./mathinput.ts";
import { account, load, login, logout, names, providers, save, signIn, signOut, user, type Session } from "./store.ts";
import { rich, svg, text } from "./tex.ts";
import { isDark, toggleTheme } from "./theme.ts";

const go = (h: string) => { location.hash = h; };
/** The maths field is the heaviest part: fetched while the start screen is already up. */
const field = () => import("./mathinput.ts");
/** Lets the browser paint before a heavy step. */
const painted = () => new Promise<void>((ok) => requestAnimationFrame(() => setTimeout(ok)));

/** Milliseconds since the start, without the time the app was in the background. Call once to stop. */
function stopwatch() {
  let from = document.hidden ? 0 : performance.now(), sum = 0;
  const flip = () => { if (document.hidden) { if (from) sum += performance.now() - from; from = 0; } else from ||= performance.now(); };
  document.addEventListener("visibilitychange", flip);
  return () => { document.removeEventListener("visibilitychange", flip); return Math.max(1, Math.round(sum + (from ? performance.now() - from : 0))); };
}

/** Why coming back from Google or Microsoft failed, if it did. Read once, then taken out of the address. */
let failed = (() => {
  const q = new URLSearchParams(location.search);
  if (!q.has("gagal") && !q.has("error")) return "";
  history.replaceState(null, "", location.pathname + location.hash);
  const e = q.get("error") ?? "";
  return e === "access_denied" ? "" : e === "account_not_linked" ? "Email ini sudah dipakai dengan cara masuk yang lain." : "Gagal masuk. Coba lagi.";
})();

export function show(root: HTMLElement) {
  let alive = true, cleanup = () => {};
  /** A fresh container per view: Lit keeps its state on the element it renders into. */
  const page = (cls = "") => { const d = document.createElement("div"); d.className = cls; root.replaceChildren(d); return d; };
  const home = () => {
    cleanup(); cleanup = () => {};
    const me = user(), s = load();
    const enter = (name: string) => { login(name); if (user()) home(); };
    const typed = (e: SubmitEvent) => { e.preventDefault(); enter(view.querySelector<MdOutlinedTextField>("md-outlined-text-field")!.value); };
    const view = page("home"), ways = providers();
    const enterWith = async (way: string) => {
      const all = view.querySelectorAll<HTMLButtonElement>(".login md-outlined-button");
      all.forEach((b) => (b.disabled = true)); failed = "";
      try { await signIn(way); } catch { failed = "Gagal masuk. Coba lagi."; if (alive) home(); }
    };
    const dialog = () => view.querySelector<MdDialog>("md-dialog")!;
    const leave = async (e: Event) => {
      const b = e.currentTarget as HTMLButtonElement; b.disabled = true;
      if (await signOut()) return home();
      b.disabled = false; dialog().querySelector(".note")!.textContent = "Tidak ada koneksi. Coba lagi.";
    };
    render(html`
      <div class="bar">${me ? html`<md-text-button class="who" aria-label=${`${ways.length ? "Akun" : "Ganti nama"}: ${me}`} title=${ways.length ? "Akun" : "Ganti nama"} @click=${() => { if (ways.length) dialog().show(); else { logout(); home(); } }}>${icon("person", "icon")}<span>${me}</span></md-text-button>` : nothing}<span class="sp"></span>
        <md-icon-button aria-label="Tema" title="Tema" @click=${() => { toggleTheme(); home(); }}>${icon(isDark() ? "light" : "dark")}</md-icon-button>
        <md-icon-button aria-label="Peta materi" title="Peta materi" @click=${() => go("#/graf")}>${icon("graph")}</md-icon-button>
      </div>
      <div class="mid"><h1>Kalkulus</h1>
        ${me ? html`<div class="acts">
          ${s?.done
            ? html`<md-filled-button @click=${() => go("#/hasil")}>${icon("insights", "icon")}Hasil</md-filled-button><md-text-button @click=${() => probe(s)}>Lanjutkan</md-text-button>`
            : html`<md-filled-button @click=${() => probe(s)}>${icon("play", "icon")}${s?.events.length ? "Lanjutkan" : "Mulai"}</md-filled-button>${s?.events.length ? html`<md-text-button @click=${() => go("#/hasil")}>Hasil</md-text-button>` : nothing}`}
        </div>` : ways.length ? html`<div class="login">
          ${ways.includes("microsoft") ? html`<md-outlined-button @click=${() => enterWith("microsoft")}>${microsoftLogo}Masuk dengan akun ITB</md-outlined-button>` : nothing}
          ${ways.includes("google") ? html`<md-outlined-button @click=${() => enterWith("google")}>${googleLogo}Masuk dengan Google</md-outlined-button>` : nothing}
          ${failed ? html`<p class="failed" role="alert">${failed}</p>` : nothing}
        </div>` : html`<form class="login" @submit=${typed}>
          <md-outlined-text-field label="Nama" required no-asterisk autocomplete="off" autocapitalize="words" enterkeyhint="go"
            @keydown=${(e: KeyboardEvent) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); view.querySelector("form")!.requestSubmit(); } }}></md-outlined-text-field>
          <md-filled-button type="submit">Masuk</md-filled-button>
          ${names().length ? html`<div class="known">${names().map((n) => html`<md-filled-tonal-button type="button" @click=${() => enter(n)}>${icon("person", "icon")}<span>${n}</span></md-filled-tonal-button>`)}</div>` : nothing}
        </form>`}
      </div>
      ${me && ways.length ? html`<md-dialog>
        <div slot="headline">${me}</div>
        <div slot="content">${account()!.email}<div class="note failed" role="alert"></div></div>
        <div slot="actions"><md-text-button @click=${() => dialog().close()}>Batal</md-text-button><md-text-button @click=${leave}>Keluar</md-text-button></div>
      </md-dialog>` : nothing}`, view);
  };

  async function probe(old: Session | null) {
    render(html`<md-circular-progress indeterminate aria-label="Memuat"></md-circular-progress>`, page("loading"));
    const [g, { mountMathInput }] = await Promise.all([loadGraph(), field()]);
    const ses: Session = old ?? { seed: (Math.random() * 2 ** 31) | 0, started: Date.now(), events: [], done: false };
    await painted();
    const E = new Engine(probeNodes(g), g.combos, { seed: ses.seed + ses.events.length, events: ses.events });
    const from = ses.events.length;
    const more = from > 0 && E.done(); // the student chose to go on after the end: 8 more questions
    ses.done = false; save(ses);
    let shown = more ? 0 : E.progress();

    const finish = () => { ses.done = true; save(ses); go("#/hasil"); };
    const turn = async () => {
      if (!alive) return;
      const over = more ? ses.events.length - from >= 8 : E.done();
      const c = over ? null : E.next();
      if (!c) return finish();
      const item = await loadQuestion(c.q.id);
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
        <md-icon-button aria-label="Tutup" title="Tutup" @click=${home}>${icon("close")}</md-icon-button>
        <md-linear-progress aria-label="Kemajuan" value=${shown}></md-linear-progress></div>`;
      const body = (inner: unknown) => html`${top}<section class="q">
        <div class="prompt" id="prompt">${text(q.p)}</div>
        ${q.f ? html`<div class="figure">${svg(q.f)}</div>` : nothing}${inner}</section>`;
      cleanup(); cleanup = () => {}; // only now: the old keyboard stays until the new one is ready
      const view = page("probe");
      if (isChoice(q)) choice(q, view, body, done, r);
      else {
        render(html`${body(html`<div class="answer"></div>
          <div class="acts-row"><md-text-button @click=${() => done("skip", {})}>Belum tahu</md-text-button></div>`)}`, view);
        const submit = () => {
          const typed = input!.values(), res = check(q as InputVariant, typed);
          if (res.kind === "nudge") return input!.nudge(res.field, res.code);
          done(res.kind, { typed, tag: res.kind === "wrong" ? res.tag : "" });
        };
        input = mountMathInput(view.querySelector<HTMLElement>(".answer")!, q as InputVariant, { onSubmit: submit });
        cleanup = () => input!.destroy();
        input.focus();
      }
    };

    const choice = (q: ChoiceVariant, view: HTMLElement, body: (x: unknown) => unknown, done: (o: "right" | "wrong" | "skip", x: { choice?: number; tag?: string }) => void, r: () => number) => {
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
        <div class="acts-row"><md-text-button @click=${() => done("skip", {})}>Belum tahu</md-text-button>
          <md-filled-button ?disabled=${sel < 0} @click=${send}>Jawab</md-filled-button></div>`)}`, view);
      draw();
      addEventListener("keydown", key);
      cleanup = () => removeEventListener("keydown", key);
    };
    turn();
  }
  home();
  field(); loadGraph();
  return () => { alive = false; cleanup(); };
}
