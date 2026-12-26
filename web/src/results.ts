// Results of the probe: where to start, which MA1101 topics are ready, mastery by strand, and the student's answers.
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import "@material/web/chips/assist-chip.js";
import "@material/web/chips/chip-set.js";
import "@material/web/dialog/dialog.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/list/list.js";
import "@material/web/list/list-item.js";
import "@material/web/progress/circular-progress.js";
import "@material/web/tabs/primary-tab.js";
import "@material/web/tabs/tabs.js";
import { html, nothing, render, type TemplateResult } from "lit";
import { isChoice, isInput, loadGraph, loadQuestion, probeNodes, type Gate, type Graph, type Variant } from "./data.ts";
import { Engine } from "./engine.ts";
import { icon, type IconName } from "./icon.ts";
import { load, save, user, type Answered, type Session } from "./store.ts";
import { rich, svg, tex, text } from "./tex.ts";
import "./results.css";

// ---- what the session says about each skill (also used by the graph) ----

export type State = "yes" | "unsure" | "no";
export const STATE: Record<State, { icon: IconName; label: string }> = {
  yes: { icon: "check", label: "Dikuasai" },
  unsure: { icon: "unsure", label: "Belum pasti" },
  no: { icon: "close", label: "Belum dikuasai" },
};
export interface Estimate {
  engine: Engine;
  /** Skills to start with, best first. */
  start: string[];
  /** undefined: the probe does not cover this skill. */
  state(id: string): State | undefined;
  gate(g: Gate): State;
  /** The lowest missing or uncertain skills under a topic. */
  gaps(g: Gate): string[];
}
let memo: { key: string; est: Estimate } | undefined;
const frame = () => new Promise((r) => setTimeout(r, 60)); // lets the progress indicator paint first

export async function estimate(g: Graph, s: Session): Promise<Estimate> {
  const key = `${s.seed}/${s.started}/${s.events.length}`;
  if (memo?.key === key) return memo.est;
  await frame();
  const engine = new Engine(probeNodes(g), g.combos, { seed: s.seed, events: s.events });
  const p = (id: string) => engine.p[engine.ix.get(id)!];
  const state = (id: string): State | undefined => {
    if (!engine.ix.has(id)) return undefined;
    const x = p(id);
    return x > 0.7 ? "yes" : x < 0.3 ? "no" : "unsure";
  };
  const est: Estimate = {
    engine,
    start: engine.frontier().slice(0, 5).map((f) => f.id),
    state,
    gate: (t) => { const st = t.req.map(state); return st.includes("no") ? "no" : st.includes("unsure") ? "unsure" : "yes"; },
    gaps: (t) => {
      const out = new Set<string>(), seen = new Set<string>();
      const walk = (id: string) => {
        if (seen.has(id)) return;
        seen.add(id);
        const below = g.byId.get(id)!.req.filter((r) => p(r) < 0.5);
        if (p(id) < 0.5 && below.length) below.forEach(walk);
        else out.add(id);
      };
      t.req.filter((r) => state(r) !== "yes").forEach(walk);
      return [...out].sort((a, b) => p(a) - p(b));
    },
  };
  memo = { key, est };
  return est;
}
export const stateIcon = (s: State, slot?: string) => html`<span class="st ${s}" slot=${slot ?? nothing} role="img" aria-label=${STATE[s].label} title=${STATE[s].label}>${icon(STATE[s].icon)}</span>`;

/** The answer key of a typed question, or what was typed. */
export const values = (v: Variant, a: string[]): TemplateResult =>
  html`<span class="vals">${a.map((x, i) => html`<span>${isInput(v) && v.l?.[i] ? html`${text(v.l[i])} ` : nothing}${tex(`\\displaystyle ${x}`)}</span>`)}</span>`;

// ---- the screen ----

type Tab = "sum" | "topics" | "answers";
let tab: Tab = "sum"; // survives a visit to the graph

export async function show(root: HTMLElement) {
  const s = load();
  if (!s?.events.length) { location.replace("#/"); return; }
  render(html`<div class="wait"><md-circular-progress indeterminate aria-label="Menghitung hasil"></md-circular-progress></div>`, root);
  const g = await loadGraph();
  const [est, variants] = await Promise.all([
    estimate(g, s),
    Promise.all(s.events.map((e) => e.item ?? loadQuestion(e.q).then((q) => q?.v[e.v], () => undefined))),
  ]);
  if (!root.isConnected) return;

  const open = new Set<string>();
  const dialog = () => root.querySelector("md-dialog")!;
  const resume = () => { if (s.done) save({ ...s, done: false }); location.hash = "#/"; };
  const restart = () => { save(null); tab = "sum"; location.hash = "#/"; };
  const download = () => {
    const { engine } = est;
    const out = {
      name: user(), started: new Date(s.started).toISOString(), seed: s.seed, answers: s.events, start: est.start,
      skills: Object.fromEntries(engine.nodes.map((n, i) => [n.id, +engine.p[i].toFixed(3)])),
      topics: Object.fromEntries(g.gates.map((t) => [t.id, est.gate(t)])),
    };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: "application/json" }));
    a.download = `hasil-kalkulus-${user()!.replace(/[^\p{L}\p{N}]+/gu, "-")}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const summary = () => html`
    <div class="cols">
      <section>
        <h2 class="title-l">Mulai dari sini</h2>
        ${est.start.length
          ? html`<md-list class="start">${est.start.map((id) => html`
              <md-list-item type="link" href="#/graf/${id}">
                <div slot="headline">${g.byId.get(id)!.title}</div>
                ${est.state(id) === "unsure" ? html`<span slot="end" class="tag label-l">${icon("unsure")}Belum pasti</span>` : nothing}
                ${icon("right", "end")}
              </md-list-item>`)}</md-list>`
          : html`<p class="done title-m">${icon("check")}Semua dikuasai</p>`}
      </section>
      <section>
        <h2 class="title-l">Penguasaan</h2>
        <ul class="strands">${g.strands.map((d) => {
          const n = { yes: 0, unsure: 0, no: 0 };
          for (const k of g.nodes) if (k.strand === d.id) { const t = est.state(k.id); if (t) n[t]++; }
          return html`<li>
            <h3 class="title-s">${d.title}</h3>
            <div class="track" aria-hidden="true">${(["yes", "unsure", "no"] as const).map((k) => n[k] ? html`<i class=${k} style="flex-grow:${n[k]}"></i>` : nothing)}</div>
            <div class="counts label-l">${(["yes", "unsure", "no"] as const).map((k) => html`<span>${stateIcon(k)}${n[k]}</span>`)}</div>
          </li>`;
        })}</ul>
      </section>
    </div>`;

  const GROUP: [State, string][] = [["yes", "Siap"], ["unsure", "Belum pasti"], ["no", "Terhambat"]];
  const topics = () => html`<div class="cols groups">${GROUP.map(([k, label]) => {
    const ts = g.gates.filter((t) => est.gate(t) === k);
    return ts.length ? html`<section>
      <h2 class="title-l">${label} <span class="muted">${ts.length}</span></h2>
      <div class="topics">${ts.map((t) => {
        const on = open.has(t.id);
        const ic = html`<md-icon slot="start" class="st ${k}" aria-hidden="true">${icon(k === "no" ? "lock" : STATE[k].icon)}</md-icon>`;
        return k === "yes"
          ? html`<div><md-list-item>${ic}<div slot="headline">${t.title}</div></md-list-item></div>`
          : html`<div><md-list-item type="button" aria-expanded=${on} @click=${() => { on ? open.delete(t.id) : open.add(t.id); update(); }}>
              ${ic}<div slot="headline">${t.title}</div><span slot="end" class="turn ${on ? "on" : ""}">${icon("more")}</span></md-list-item>
            ${on ? html`<div class="gaps"><md-chip-set aria-label=${t.title}>${est.gaps(t).map((id) => html`<md-assist-chip href="#/graf/${id}" label=${g.byId.get(id)!.title} title=${g.byId.get(id)!.title}>
                ${icon(STATE[est.state(id)!].icon, "icon")}</md-assist-chip>`)}</md-chip-set></div>` : nothing}</div>`;
      })}</div>
    </section>` : nothing;
  })}</div>`;

  const row = (cls: string, ic: IconName, label: string, body: unknown) =>
    html`<div class="ans ${cls}"><span class="ic" role="img" aria-label=${label} title=${label}>${icon(ic)}</span><div class="scroll">${body}</div></div>`;
  const key = (v: Variant) => (isChoice(v) ? rich(v.o[0]) : values(v, isInput(v) ? v.a : []));
  const mine = (v: Variant, e: Answered) => (isChoice(v) ? (e.choice === undefined ? nothing : rich(v.o[e.choice])) : values(v, e.typed ?? []));
  const answers = () => html`<ol class="answers">${s.events.map((e, i) => {
    const v = variants[i];
    if (!v) return nothing;
    return html`<li>
      <p class="q body-l">${text(v.p)}</p>
      ${v.f ? svg(v.f) : nothing}
      ${e.out === "right" ? row("right", "check", "Jawabanmu benar", mine(v, e)) : html`
        ${e.out === "skip" ? row("skip", "remove", "Dilewati", "Dilewati") : row("wrong", "close", "Jawabanmu", mine(v, e))}
        ${row("key", "check", "Jawaban yang benar", key(v))}`}
    </li>`;
  })}</ol>`;

  const TABS: [Tab, string][] = [["sum", "Ringkasan"], ["topics", "Topik"], ["answers", "Jawaban"]];
  const pages = { sum: summary, topics, answers };
  function update() {
    render(html`
      <div class="res">
        <header>
          <div class="bar">
            <h1 class="title-l">Hasil</h1><span class="sp"></span>
            <md-icon-button aria-label="Mulai ulang" title="Mulai ulang" @click=${() => dialog().show()}>${icon("restart")}</md-icon-button>
            <md-icon-button aria-label="Unduh hasil" title="Unduh hasil" @click=${download}>${icon("download")}</md-icon-button>
            <md-icon-button aria-label="Graf keterampilan" title="Graf keterampilan" href="#/graf">${icon("graph")}</md-icon-button>
            <md-filled-tonal-button @click=${resume}>Lanjut</md-filled-tonal-button>
          </div>
          <md-tabs aria-label="Hasil" @change=${(e: Event) => { const t = TABS[(e.target as any).activeTabIndex]?.[0]; if (t && t !== tab) { tab = t; update(); scrollTo(0, 0); } }}>
            ${TABS.map(([id, label]) => html`<md-primary-tab id="tab-${id}" aria-controls="panel" ?active=${tab === id}>${label}</md-primary-tab>`)}
          </md-tabs>
        </header>
        <div class="page" id="panel" role="tabpanel" aria-labelledby="tab-${tab}">${pages[tab]()}</div>
        <md-dialog>
          <div slot="headline">Hapus jawaban dan mulai ulang?</div>
          <div slot="actions">
            <md-text-button @click=${() => dialog().close()}>Batal</md-text-button>
            <md-text-button @click=${restart}>Hapus</md-text-button>
          </div>
        </md-dialog>
      </div>`, root);
  }
  render(nothing, root);
  update();
}
