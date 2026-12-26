// Topik: the course by week, and one topic as a path: its skills in order, with only those foundations under them that are missing.
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import { html, nothing, render } from "lit";
import { loadGraph, type Gate, type Graph } from "./data.ts";
import { L, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import type { Learner } from "./learn/types.ts";
import { able, course, current, learn, target } from "./learning.ts";
import { go, markOf, ofTotal, row, skillRow, strip, top } from "./parts.ts";
import "./topics.css";

let query = "";
export async function show(root: HTMLElement, id: string) {
  const g = await loadGraph(), learner = await learn.learner(g), t = g.topic.get(id);
  if (t) one(root, g, learner, t); else all(root, g, learner);
}

function all(root: HTMLElement, g: Graph, learner: Learner) {
  const courses = [...new Set(g.gates.map((t) => t.course))].filter((c) => g.gates.some((t) => t.course === c && t.skills.length));
  let which = courses[0] ?? "MA1101";
  const now = current(g, learner, learn.profile().hide), aim = new Set(target(g)?.topics);
  const norm = (s: string) => s.toLowerCase(), hit = (x: { title: string; en: string }) => norm(query).split(/\s+/).every((w) => norm(`${x.title} ${x.en}`).includes(w));
  const topic = (t: Gate) => {
    const n = t.skills.filter((s) => able(learner.state(s))).length, away = learn.profile().hide?.includes(t.id);
    return row({ href: `#/topik/${t.id}`, cls: `${t.id === now.id ? "here" : ""} ${away ? "away" : ""}`, head: html`${title(t)}${aim.has(t.id) ? html`<span class="aim" role="img" aria-label=${L("Untuk target", "For your target")} title=${L("Untuk target", "For your target")}>${icon("flag")}</span>` : nothing}`,
      sub: away ? L("Disisihkan", "Put aside") : t.skills.length ? strip(learner, t.skills, 14) : undefined, end: n ? html`<span class=${n === t.skills.length ? "all" : ""} aria-label=${ofTotal(n, t.skills.length)}>${n}/${t.skills.length}</span>` : undefined });
  };
  const weeks = () => {
    const by = new Map<number, Gate[]>();
    for (const t of course(g, which)) by.set(t.week, [...(by.get(t.week) ?? []), t]);
    const exam = (kind: "uts" | "uas") => { const p = g.quizzes.find((q) => q.kind === kind && q.course === which); return p ? html`<a class="mile" href="#/kuis/${p.id}"><md-ripple></md-ripple><md-focus-ring></md-focus-ring>${kind.toUpperCase()}${icon("right")}</a>` : html`<div class="mile">${kind.toUpperCase()}</div>`; };
    const half = (from: number, to: number, kind: "uts" | "uas") => html`<div class="half">${[...by].filter(([w]) => w >= from && w <= to).map(([w, ts]) => html`<section class="week"><h2 class="wide" aria-label=${L(`Minggu ${w}`, `Week ${w}`)}>${w}</h2><ul class="group">${ts.map(topic)}</ul></section>`)}${exam(kind)}</div>`;
    return html`${half(0, 9, "uts")}${half(10, 99, "uas")}`;
  };
  const found = () => {
    const ts = g.gates.filter(hit), ns = g.nodes.filter(hit).sort((a, b) => +!norm(title(a)).startsWith(norm(query)) - +!norm(title(b)).startsWith(norm(query))).slice(0, 40);
    if (!ts.length && !ns.length) return html`<p class="none body-l muted">${L("Tidak ditemukan", "Nothing found")}</p>`;
    return html`<div class="found">${ts.length ? html`<section><h2 class="sec">${L("Topik", "Topics")}</h2><ul class="group">${ts.map(topic)}</ul></section>` : nothing}
      ${ns.length ? html`<section><h2 class="sec">${L("Materi", "Skills")}</h2><ul class="group">${ns.map((n) => skillRow(g, learner, n.id))}</ul></section>` : nothing}</div>`;
  };
  const draw = () => render(html`<div class="topics">
    <h1 class="vh">${L("Topik", "Topics")}</h1>
    <div class="find"><div class="pill"><label>${icon("search")}<input type="search" placeholder=${L("Cari materi", "Find a skill")} aria-label=${L("Cari materi", "Find a skill")} .value=${query} @input=${(e: Event) => { query = (e.target as HTMLInputElement).value.trimStart(); draw(); }}></label>
      ${query ? html`<md-icon-button aria-label=${L("Hapus", "Clear")} title=${L("Hapus", "Clear")} @click=${() => { query = ""; draw(); root.querySelector("input")!.focus(); }}>${icon("close")}</md-icon-button>`
      : html`<md-icon-button href="#/graf" aria-label=${L("Peta semua materi", "Map of all skills")} title=${L("Peta semua materi", "Map of all skills")}>${icon("graph")}</md-icon-button>`}</div></div>
    ${courses.length > 1 && !query ? html`<div class="courses" role="group">${courses.map((c) => html`<button class="chip label-l" aria-pressed=${c === which} @click=${() => { which = c; draw(); }}>${c}</button>`)}</div>` : nothing}
    <div class="pg weeks">${query ? found() : weeks()}</div></div>`, root);
  draw();
  // opens at the week the student is in
  if (!query && !history.state?.y) { const el = root.querySelector(".here"); if (el && el.getBoundingClientRect().bottom > innerHeight - 100) el.closest(".week")!.scrollIntoView({ block: "center" }); }
}

function one(root: HTMLElement, g: Graph, learner: Learner, t: Gate) {
  const ready = t.skills.filter((s) => able(learner.state(s))).length, done = ready === t.skills.length, begun = t.skills.some((s) => learner.state(s) !== "new");
  const seen = new Set(t.skills), open = new Set<string>();
  /** Each skill with the missing foundations that come first; a foundation is listed once, where it is first needed. */
  const path = t.skills.map((s) => ({ s, under: able(learner.state(s)) ? [] : learner.gaps(s).filter((x) => !seen.has(x) && seen.add(x)) }));
  const next = path.flatMap((p) => [...p.under, p.s]).find((s) => !able(learner.state(s)));
  const node = (s: string, foot: boolean) => {
    const st = learner.state(s), m = learner.mastery(s);
    return html`<li class="${foot ? "foot" : ""} ${able(st) ? "ok" : ""} ${s === next ? "next" : ""}"><a href="#/materi/${s}" aria-current=${s === next ? "step" : "false"}><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>
      <span class="dot">${markOf(learner, s)}</span><span class="txt"><span class="head">${title(g.byId.get(s)!)}</span>${st === "learning" ? html`<span class="sub">${ofTotal(m.wins, m.need)}</span>` : st === "refresh" ? html`<span class="sub">${L("Waktunya diulang", "Due again")}</span>` : nothing}</span></a></li>`;
  };
  const MANY = 3;
  const draw = () => render(html`${top({ cls: "w2", back: "#/topik" })}
    <div class="pg w2 topic"><header>
      <div><p class="title-m muted">${L(`Minggu ${t.week}`, `Week ${t.week}`)}</p><h1 class="wide">${title(t)}</h1>
        ${ready ? html`<p class="title-m count">${L("Bisa", "Can do")} ${ofTotal(ready, t.skills.length)}</p>` : nothing}</div>
      ${t.skills.length ? html`
      <div class="start">${done ? html`<md-filled-tonal-button class="mid" @click=${() => go({ t: "topic", id: t.id })}>${icon("play", "icon")}${L("Latihan lagi", "Practise more")}</md-filled-tonal-button>`
        : html`<md-filled-button class="big" @click=${() => go({ t: "topic", id: t.id })}>${icon("play", "icon")}${begun ? L("Lanjutkan", "Continue") : L("Mulai", "Start")}</md-filled-button>
          <md-text-button class="mid" @click=${() => go({ t: "test", id: t.id })}>${L("Aku sudah bisa", "I can already do this")}</md-text-button>`}</div>` : nothing}
    </header>
    <div><ol class="path">${path.map(({ s, under }) => {
      const few = open.has(s) || under.length <= MANY + 1 ? under : under.slice(0, MANY);
      return html`${few.map((x) => node(x, true))}${few.length < under.length ? html`<li class="foot rest"><button class="label-l" @click=${() => { open.add(s); draw(); }}><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring><span class="dot">${icon("more")}</span>${L(`${under.length - MANY} lagi`, `${under.length - MANY} more`)}</button></li>` : nothing}${node(s, false)}`;
    })}</ol>
    <md-text-button class="aside" @click=${() => { const h = learn.profile().hide ?? []; learn.setProfile({ hide: h.includes(t.id) ? h.filter((x) => x !== t.id) : [...h, t.id] }); draw(); }}>${learn.profile().hide?.includes(t.id) ? L("Pakai lagi topik ini", "Bring this topic back") : L("Sisihkan topik ini", "Put this topic aside")}</md-text-button></div></div>`, root);
  draw();
}
