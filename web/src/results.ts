// Results of the probe: where to start, which MA1101 topics are ready, mastery by strand, and the student's answers.
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import "@material/web/chips/assist-chip.js";
import "@material/web/chips/chip-set.js";
import "@material/web/dialog/dialog.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/button/filled-button.js";
import "@material/web/list/list.js";
import "@material/web/list/list-item.js";
import "@material/web/progress/circular-progress.js";
import "@material/web/tabs/primary-tab.js";
import "@material/web/tabs/tabs.js";
import { html, nothing, render } from "lit";
import { key, values } from "./answers.ts";
import { before, isChoice, loadGraph, loadQuestion, probeNodes, type Gate, type Graph, type Variant } from "./data.ts";
import { Engine } from "./engine.ts";
import { L, title } from "./i18n.ts";
import { icon, type IconName } from "./icon.ts";
import { row as line, top } from "./parts.ts";
import { load, save, user, type Answered, type Session } from "./store.ts";
import { rich, svg, text } from "./tex.ts";
import "./results.css";

// ---- what the session says about each skill (also used by the graph) ----

export type State = "yes" | "unsure" | "no";
export const STATE: Record<State, { icon: IconName; label: string }> = {
  yes: { icon: "check", label: L("Bisa", "Can do") },
  unsure: { icon: "unsure", label: L("Belum pasti", "Not sure yet") },
  no: { icon: "close", label: L("Belum bisa", "Can't do yet") },
};
export interface Estimate {
  engine: Engine;
  /** Skills to start with, best first. */
  start: string[];
  /** undefined: the probe does not cover this skill. */
  state(id: string): State | undefined;
  /** Whether a topic can be started. "can": all of its own skills are there already. */
  gate(g: Gate): State | "can";
  /** The lowest missing or uncertain skills under a topic. */
  gaps(g: Gate): string[];
}
let memo: { key: string; est: Estimate } | undefined;
const frame = () => new Promise((r) => setTimeout(r, 60)); // lets the progress indicator paint first

export async function estimate(g: Graph, s: Session): Promise<Estimate> {
  const key = `${s.seed}/${s.started}/${s.events.length}/${s.calc}`;
  if (memo?.key === key) return memo.est;
  await frame();
  const engine = new Engine(probeNodes(g, s), g.combos, { seed: s.seed, events: s.events });
  const p = (id: string) => engine.p[engine.ix.get(id)!], missed = engine.missed();
  const state = (id: string): State | undefined => {
    if (!engine.ix.has(id)) return undefined;
    const x = p(id);
    return x > 0.7 ? "yes" : x < 0.3 && missed.has(id) ? "no" : "unsure";
  };
  // nothing likely missing: then what is least sure, of the skills whose prerequisites are there
  const lowest = () => engine.nodes.filter((n) => state(n.id) !== "yes" && n.req.every((r) => state(r) === "yes")).map((n) => n.id).sort((a, b) => p(a) - p(b));
  const first = engine.frontier().map((f) => f.id);
  const est: Estimate = {
    engine,
    start: (first.length ? first : lowest()).slice(0, 5),
    state,
    gate: (t) => { if (t.skills.length && t.skills.every((k) => state(k) === "yes")) return "can"; const st = before(g, t).map(state); return st.includes("no") ? "no" : st.includes("unsure") ? "unsure" : "yes"; },
    gaps: (t) => {
      const out = new Set<string>(), seen = new Set<string>();
      const walk = (id: string) => {
        if (seen.has(id)) return;
        seen.add(id);
        const below = g.byId.get(id)!.req.filter((r) => p(r) < 0.5);
        if (p(id) < 0.5 && below.length) below.forEach(walk);
        else out.add(id);
      };
      before(g, t).filter((r) => engine.ix.has(r) && state(r) !== "yes").forEach(walk);
      return [...out].sort((a, b) => p(a) - p(b));
    },
  };
  memo = { key, est };
  return est;
}
export const stateIcon = (s: State, slot?: string) => html`<span class="found-st ${s}" slot=${slot ?? nothing} role="img" aria-label=${STATE[s].label} title=${STATE[s].label}>${icon(STATE[s].icon)}</span>`;

// ---- the screen ----

type Tab = "sum" | "topics" | "answers";
let tab: Tab = "sum"; // these two survive a visit to a skill or the graph
const open = new Set<string>(); // areas and topics

export async function show(root: HTMLElement) {
  const s = load();
  if (!s?.events.length) { location.replace("#/"); return; }
  render(html`<div class="wait"><md-circular-progress indeterminate aria-label=${L("Menghitung hasil", "Working out the result")}></md-circular-progress></div>`, root);
  const g = await loadGraph();
  const [est, variants] = await Promise.all([
    estimate(g, s),
    Promise.all(s.events.map((e) => e.item ?? loadQuestion(e.q).then((q) => q?.v[e.v], () => undefined))),
  ]);
  if (!root.isConnected) return;

  const dialog = () => root.querySelector("md-dialog")!;
  const resume = () => { location.hash = s.done ? "#/cek/lagi" : "#/cek"; };
  const restart = () => { save(null); tab = "sum"; open.clear(); location.hash = "#/cek"; };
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

  const toggle = (id: string) => { open.has(id) ? open.delete(id) : open.add(id); update(); };
  const summary = () => html`
    <div class="cols">
      <section>
        <h2 class="wide">${L("Mulai dari sini", "Start here")}</h2>
        ${est.start.length
          ? html`<ul class="group start">${est.start.map((id) => line({ href: `#/materi/${id}`, head: title(g.byId.get(id)!), end: icon("right") }))}</ul>`
          : html`<p class="done title-m">${icon("check")}${s.calc ? L("Kamu sudah bisa semua materi", "You know everything here") : L("Kamu sudah bisa semua materi dasar", "You know all the basics")}</p>`}
        <md-filled-button class="big full" href="#/">${L("Lihat rencana hari ini", "See today's plan")}</md-filled-button>
      </section>
      <section>
        <h2 class="sec">${L("Per bidang", "By area")}</h2>
        <ul class="strands">${g.strands.map((d) => {
          const of: Record<State, string[]> = { yes: [], unsure: [], no: [] }, on = open.has(d.id);
          for (const k of g.nodes) if (k.strand === d.id) { const t = est.state(k.id); if (t) of[t].push(k.id); }
          if (!of.yes.length && !of.unsure.length && !of.no.length) return nothing;
          return html`<li>
            <h3><button class="area" aria-expanded=${on} @click=${() => toggle(d.id)}>
              <span class="title-s">${title(d)}</span>
              <span class="turn ${on ? "on" : ""}">${icon("more")}</span>
              <span class="track" aria-hidden="true">${(["yes", "unsure", "no"] as const).map((k) => of[k].length ? html`<i class=${k} style="flex-grow:${of[k].length}"></i>` : nothing)}</span>
              <span class="counts label-l">${(["yes", "unsure", "no"] as const).map((k) => html`<span>${stateIcon(k)}${of[k].length}</span>`)}</span>
            </button></h3>
            ${on ? html`<div class="detail">${(["no", "unsure", "yes"] as const).map((k) => of[k].length ? html`
              <h4 class="sec">${STATE[k].label}<span class="aside">${of[k].length}</span></h4>
              <ul class="group">${of[k].map((id) => line({ href: `#/materi/${id}`, start: stateIcon(k), head: title(g.byId.get(id)!), end: icon("right") }))}</ul>` : nothing)}</div>` : nothing}
          </li>`;
        })}</ul>
      </section>
    </div>
    <ul class="group more">${line({ click: resume, start: icon("play"), head: s.done ? L("Jawab 8 soal lagi", "Answer 8 more questions") : L("Lanjutkan tes awal", "Continue the first test"), end: icon("right") })}</ul>`;

  const GROUP: [State | "can", string][] = [["can", L("Sudah bisa", "Can do")], ["yes", L("Siap", "Ready")], ["unsure", L("Belum pasti", "Not sure yet")], ["no", L("Belum siap", "Not ready")]];
  const topics = () => html`<div class="cols groups">${GROUP.map(([k, label]) => {
    const ts = g.gates.filter((t) => t.req.length && est.gate(t) === k);
    const known = k === "can" || k === "yes";
    return ts.length ? html`<section>
      <h2 class="sec">${label}<span class="aside">${ts.length}</span></h2>
      <div class="topics">${ts.map((t) => {
        const on = open.has(t.id);
        const ic = html`<md-icon slot="start" class="found-st ${k === "can" ? "yes" : k}" aria-hidden="true">${icon(k === "no" ? "lock" : k === "can" ? "check" : k === "yes" ? "play" : STATE[k].icon)}</md-icon>`;
        return known
          ? html`<div><md-list-item type="link" href="#/topik/${t.id}">${ic}<div slot="headline">${title(t)}</div><span slot="end">${icon("right")}</span></md-list-item></div>`
          : html`<div><md-list-item type="button" aria-expanded=${on} @click=${() => toggle(t.id)}>
              ${ic}<div slot="headline">${title(t)}</div><span slot="end" class="turn ${on ? "on" : ""}">${icon("more")}</span></md-list-item>
            ${on ? html`<div class="gaps"><md-chip-set aria-label=${title(t)}>${est.gaps(t).map((id) => html`<md-assist-chip href="#/materi/${id}" label=${title(g.byId.get(id)!)} title=${title(g.byId.get(id)!)}>
                ${icon(STATE[est.state(id)!].icon, "icon")}</md-assist-chip>`)}</md-chip-set></div>` : nothing}</div>`;
      })}</div>
    </section>` : nothing;
  })}</div>`;

  const row = (cls: string, ic: IconName, label: string, body: unknown) =>
    html`<div class="ans ${cls}"><span class="ic" role="img" aria-label=${label} title=${label}>${icon(ic)}</span><div class="scroll">${body}</div></div>`;
  const mine = (v: Variant, e: Answered) => (isChoice(v) ? (e.choice === undefined ? nothing : rich(v.o[e.choice])) : values(v, e.typed ?? []));
  const answers = () => html`<ol class="answers">${s.events.map((e, i) => {
    const v = variants[i];
    if (!v) return nothing;
    return html`<li>
      <p class="q body-l">${text(v.p)}</p>
      ${v.f ? svg(v.f) : nothing}
      ${e.out === "right" ? row("right", "check", L("Jawabanmu benar", "Your answer is right"), mine(v, e)) : html`
        ${e.out === "skip" ? row("skip", "remove", L("Dilewati", "Skipped"), L("Dilewati", "Skipped")) : row("wrong", "close", L("Jawabanmu", "Your answer"), mine(v, e))}
        ${row("key", "check", L("Jawaban yang benar", "The right answer"), key(v))}`}
    </li>`;
  })}</ol>`;

  const TABS: [Tab, string][] = [["sum", L("Ringkasan", "Summary")], ["topics", L("Topik", "Topics")], ["answers", L("Jawaban", "Answers")]];
  const pages = { sum: summary, topics, answers };
  function update() {
    render(html`
      <div class="res">
        <header>
          ${top({ cls: "w2", back: "#/kemajuan", title: L("Hasil tes awal", "First test result"), end: html`
            <md-icon-button aria-label=${L("Unduh hasil", "Download the result")} title=${L("Unduh hasil", "Download the result")} @click=${download}>${icon("download")}</md-icon-button>
            <md-icon-button aria-label=${L("Mulai ulang", "Start over")} title=${L("Mulai ulang", "Start over")} @click=${() => dialog().show()}>${icon("restart")}</md-icon-button>` })}
          <md-tabs aria-label=${L("Hasil", "Result")} @change=${(e: Event) => { const t = TABS[(e.target as any).activeTabIndex]?.[0]; if (t && t !== tab) { tab = t; update(); scrollTo(0, 0); } }}>
            ${TABS.map(([id, label]) => html`<md-primary-tab id="tab-${id}" aria-controls="panel" ?active=${tab === id}>${label}</md-primary-tab>`)}
          </md-tabs>
        </header>
        <div class="page" id="panel" role="tabpanel" aria-labelledby="tab-${tab}">${pages[tab]()}</div>
        <md-dialog>
          <div slot="headline">${L("Hapus jawabanmu dan ulangi tes?", "Delete your answers and start over?")}</div>
          <div slot="actions">
            <md-text-button @click=${() => dialog().close()}>${L("Batal", "Cancel")}</md-text-button>
            <md-text-button @click=${restart}>${L("Hapus", "Delete")}</md-text-button>
          </div>
        </md-dialog>
      </div>`, root);
  }
  render(nothing, root);
  update();
}
