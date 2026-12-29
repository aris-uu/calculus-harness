// Topik: every topic, by area, and one topic as a path: its skills in order, with only those foundations under them that are missing.
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import { html, nothing, render } from "lit";
import { isAtomic, loadGraph, nodeRole, type Gate, type Graph, type NodeRole } from "./data.ts";
import { L, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import type { Learner } from "./learn/types.ts";
import { able, current, learn, target } from "./learning.ts";
import { go, gridSummary, kindFilters, markOf, nodeKindBadge, ofTotal, row, skillRow, strip, top } from "./parts.ts";
import "./topics.css";

let query = "";
export async function show(root: HTMLElement, id: string) {
  const g = await loadGraph(), learner = await learn.learner(g), t = g.topic.get(id);
  if (t) one(root, g, learner, t); else all(root, g, learner);
}

function all(root: HTMLElement, g: Graph, learner: Learner) {
  let kind: NodeRole | undefined;
  const topics = () => !kind ? g.gates : g.gates.map(t => ({ ...t, skills: t.skills.filter(id => nodeRole(g.byId.get(id)!) === kind) })).filter(t => t.skills.length);
  const now = current(g), aim = new Set(target(g)?.topics);
  const norm = (s: string) => s.toLowerCase(), hit = (x: { title: string; en: string }) => norm(query).split(/\s+/).every((w) => norm(`${x.title} ${x.en}`).includes(w));
  const topic = (t: Gate) => {
    const n = t.skills.filter((s) => learner.known(s)).length, away = learn.profile().hide?.includes(t.id);
    return row({ href: `#/topik/${t.id}`, cls: `${t.id === now?.id ? "here" : ""} ${away ? "away" : ""}`, head: html`${title(t)}${aim.has(t.id) ? html`<span class="aim" role="img" aria-label=${L("Untuk kuis atau ujianmu", "For your quiz or exam")} title=${L("Untuk kuis atau ujianmu", "For your quiz or exam")}>${icon("flag")}</span>` : nothing}`,
      sub: !away && t.skills.length ? strip(learner, t.skills, 14) : undefined, end: away ? L("Di luar rencana", "Not in plan") : n ? html`<span class=${n === t.skills.length ? "all" : ""} aria-label=${ofTotal(n, t.skills.length)}>${n}/${t.skills.length}</span>` : undefined });
  };
  const areas = () => { const visible = topics(); return g.strands.map((x) => {
    const ts = visible.filter((t) => t.strand === x.id), ids = ts.flatMap((t) => t.skills), n = ids.filter((k) => learner.known(k)).length;
    if (!ts.length) return nothing;
    return html`<section class="area"><h2 class="sec">${title(x)}${n ? html`<span class="aside" aria-label=${ofTotal(n, ids.length)}>${n}/${ids.length}</span>` : nothing}</h2><ul class="group">${ts.map(topic)}</ul></section>`;
  }); };
  const found = () => {
    const ts = topics().filter(hit), ns = g.nodes.filter(n => !isAtomic(n) && (!kind || kind === nodeRole(n)) && hit(n)).sort((a, b) => +!norm(title(a)).startsWith(norm(query)) - +!norm(title(b)).startsWith(norm(query))).slice(0, 40);
    if (!ts.length && !ns.length) return html`<p class="none body-l muted">${L("Tidak ditemukan", "Nothing found")}</p>`;
    return html`<div class="found">${ts.length ? html`<section><h2 class="sec">${L("Topik", "Topics")}</h2><ul class="group">${ts.map(topic)}</ul></section>` : nothing}
      ${ns.length ? html`<section><h2 class="sec">${L("Materi", "Skills")}</h2><ul class="group">${ns.map((n) => skillRow(g, learner, n.id, nodeKindBadge(n)))}</ul></section>` : nothing}</div>`;
  };
  const draw = () => render(html`<div class="topics">
    <h1 class="vh">${L("Topik", "Topics")}</h1>
    <div class="find"><div class="pill"><label>${icon("search")}<input type="search" placeholder=${L("Cari materi", "Find a skill")} aria-label=${L("Cari materi", "Find a skill")} .value=${query} @input=${(e: Event) => { query = (e.target as HTMLInputElement).value.trimStart(); draw(); }}></label>
      ${query ? html`<md-icon-button aria-label=${L("Hapus", "Clear")} title=${L("Hapus", "Clear")} @click=${() => { query = ""; draw(); root.querySelector("input")!.focus(); }}>${icon("close")}</md-icon-button>`
      : html`<md-icon-button href="#/graf" aria-label=${L("Peta semua materi", "Map of all skills")} title=${L("Peta semua materi", "Map of all skills")}>${icon("graph")}</md-icon-button>`}</div></div>
    <div class="controls">
      ${kindFilters(kind, k => { kind = k; draw(); })}
      <ul class="group">${row({ href: "#/keterampilan", start: icon("bolt"), head: L("Otomatisasi", "Automaticity"), end: icon("right") })}</ul>
    </div>
    <div class="pg ${query ? "" : "areas"}">${query ? found() : areas()}</div></div>`, root);
  draw();
  // opens at the topic of today's lesson
  if (!query && !history.state?.y) { const el = root.querySelector(".here"); if (el && el.getBoundingClientRect().bottom > innerHeight - 100) el.scrollIntoView({ block: "center" }); }
}

function one(root: HTMLElement, g: Graph, learner: Learner, t: Gate) {
  const ready = t.skills.filter((s) => learner.known(s)).length, done = ready === t.skills.length, begun = t.skills.some((s) => learner.state(s) !== "new");
  const seen = new Set(t.skills), open = new Set<string>();
  /** Each skill with the missing foundations that come first; a foundation is listed once, where it is first needed. */
  const path = t.skills.map((s) => ({ s, under: learner.known(s) ? [] : learner.gaps(s).filter((x) => !seen.has(x) && seen.add(x)) }));
  const left = path.flatMap((p) => [...p.under, p.s]).filter((s) => !able(learner.state(s))), next = left.find((s) => !learner.known(s)) ?? left[0];
  const node = (s: string, foot: boolean) => {
    const st = learner.state(s), n = g.byId.get(s)!, summary = gridSummary(g, learner, s);
    return html`<li class="${foot ? "foot" : ""} ${learner.known(s) ? "ok" : ""} ${s === next ? "next" : ""}"><a href="#/materi/${s}" aria-current=${s === next ? "step" : "false"}><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>
      <span class="dot">${markOf(learner, s)}</span><span class="txt"><span class="head">${title(n)}</span>
        <span class="sub kind">${nodeKindBadge(n)}${summary ? html`<span>${summary}</span>` : nothing}</span>${st === "refresh" ? html`<span class="sub">${L("Perlu diulang", "Due for review")}</span>` : nothing}</span></a></li>`;
  };
  const MANY = 3;
  const draw = () => render(html`${top({ cls: "w2", back: "#/topik" })}
    <div class="pg w2 topics topic"><header>
      <div><h1 class="wide">${title(t)}</h1>
        ${ready ? html`<p class="title-m count">${L("Sudah bisa", "Can do")} ${ofTotal(ready, t.skills.length)}</p>` : nothing}</div>
      ${t.skills.length ? html`
      <div class="start">${done ? html`<md-filled-tonal-button class="mid" @click=${() => go({ t: "topic", id: t.id })}>${icon("play", "icon")}${L("Latihan lagi", "Practise more")}</md-filled-tonal-button>`
        : html`<md-filled-button class="mid" @click=${() => go({ t: "topic", id: t.id })}>${icon("play", "icon")}${begun ? L("Lanjutkan", "Continue") : L("Mulai", "Start")}</md-filled-button>
          <md-text-button class="mid" @click=${() => go({ t: "test", id: t.id })}>${L("Aku sudah bisa", "I can do this")}</md-text-button>`}</div>` : nothing}
    </header>
    <div><ol class="path">${path.map(({ s, under }) => {
      const few = open.has(s) || under.length <= MANY + 1 ? under : under.slice(0, MANY);
      return html`${few.map((x) => node(x, true))}${few.length < under.length ? html`<li class="foot rest"><button class="label-l" @click=${() => { open.add(s); draw(); }}><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring><span class="dot">${icon("more")}</span>${L(`${under.length - MANY} lagi`, `${under.length - MANY} more`)}</button></li>` : nothing}${node(s, false)}`;
    })}</ol>
    <md-text-button class="aside" @click=${() => { const h = learn.profile().hide ?? []; learn.setProfile({ hide: h.includes(t.id) ? h.filter((x) => x !== t.id) : [...h, t.id] }); draw(); }}>${learn.profile().hide?.includes(t.id) ? L("Masukkan lagi ke rencana", "Put back in my plan") : L("Keluarkan dari rencana", "Leave out of my plan")}</md-text-button></div></div>`, root);
  draw();
}
