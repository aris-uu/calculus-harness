// Materi: one skill. What it is, an example worked step by step, what it needs and what it opens, and practising it.
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import { html, nothing, render } from "lit";
import { key } from "./answers.ts";
import { pace } from "./basics.ts";
import { ruleParts } from "./coach.ts";
import { chart } from "./chart.ts";
import { isAtomic, isFact, isTrick, loadGraph, loadLesson, loadQuestions, type Lesson, type PlotSpec, type Question } from "./data.ts";
import type { FilmView } from "./film/film.ts";
import type { Strategy } from "./film/tokens.ts";
import { L, lang, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import { drillable } from "./learn/drill.ts";
import { able, learn } from "./learning.ts";
import { day, fluencyGrid, fluencyMark, fluencyName, go, gridSummary, mark, nodeKindBadge, ofTotal, secs, skillRow, stateName, top } from "./parts.ts";
import { svg, tex, text } from "./tex.ts";
import { LESSON } from "./tricks.ts";
import "./skill.css";

const plots = Object.values(import.meta.glob<{ mountPlot(host: HTMLElement, g: PlotSpec): { destroy(): void } }>("./plot.ts"))[0];

export async function show(root: HTMLElement, id: string) {
  const g = await loadGraph(), n = g.byId.get(id);
  if (!n) { location.replace("#/topik"); return; }
  const learner = await learn.learner(g), st = learner.state(id), m = learner.mastery(id), topic = n.topic && g.topic.get(n.topic);
  const parent = n.auto?.group ? g.byId.get(n.auto.group) : undefined;
  const summary = gridSummary(g, learner, id);
  let selected: string | undefined;
  const opens = g.nodes.filter((x) => !isAtomic(x) && x.req.includes(id)).map((x) => x.id), ready = able(st);
  let made: Strategy | undefined, lesson: Lesson | undefined, q: Question | undefined, missing = false, plot: { destroy(): void } | undefined, alive = true;
  const fl = learner.fluency(id), f = fl?.state === "no" ? undefined : fl; // how quick, once it goes right
  let shown = 0, at = -1, film: FilmView | undefined;
  const why = new Set<number>(), trick = isTrick(n), fact = isFact(n) && !parent && !summary, stage = document.createElement("div"); // stage: where the animation of a trick goes, if it has one
  stage.className = "stage";

  const example = () => {
    const v = q?.v[0];
    if (!v) return nothing;
    const st = v.st ?? [];
    return html`<section class="example"><h2 class="sec">${L("Contoh", "Example")}</h2>
      <div class="ask">${text(v.p)}${v.f ? svg(v.f) : nothing}</div>
      <ol>${st.slice(0, shown).map((s, i) => html`<li><span class="no" aria-hidden="true">${i + 1}</span><div class="do"><span class="what"><span class="title-s">${text(s.d)}</span>${s.w ? html`<md-text-button aria-expanded=${why.has(i)} @click=${() => { why.has(i) ? why.delete(i) : why.add(i); draw(); }}>${L("Kenapa?", "Why?")}</md-text-button>` : nothing}</span>
        <div class="scroll">${tex(`\\displaystyle ${s.x}`)}</div>
        ${s.w && why.has(i) ? html`<p class="body-m">${text(s.w)}</p>` : nothing}</div></li>`)}</ol>
      ${st.length ? shown < st.length ? html`<div class="more"><md-filled-tonal-button @click=${() => { shown++; draw(); }}>${shown ? L("Langkah berikutnya", "Next step") : L("Langkah pertama", "First step")}</md-filled-tonal-button></div>` : nothing
        : shown ? html`<div class="scroll key">${key(v)}</div>` : html`<div class="more"><md-filled-tonal-button @click=${() => { shown = 1; draw(); }}>${L("Lihat jawabannya", "Show the answer")}</md-filled-tonal-button></div>`}
    </section>`;
  };
  const links = (name: string, ids: string[]) => ids.length ? html`<section><h2 class="sec">${name}</h2><ul class="group">${ids.map((i) => skillRow(g, learner, i))}</ul></section>` : nothing;
  /** Thinking time from day to day. */
  const time = () => {
    if (!f?.days.length) return nothing;
    const quick = f.days.filter((d) => d.quick).length, p = f.days.slice(-12);
    return html`<section class="pace"><h2 class="sec">${L("Waktu berpikir", "Thinking time")}${p.length < 3 ? html`<span class="aside">${pace(f)}</span>` : nothing}</h2>
      ${p.length > 2 ? chart(p.map((d) => ({ v: d.ms, value: secs(d.ms), when: day(d.t) })), at, (i) => { if (i !== at) { at = i; draw(); } }) : nothing}
      ${f.state === "can" && quick ? html`<p class="body-l">${L(`Cepat dan benar di ${quick} hari`, `Quick and right on ${quick} ${quick === 1 ? "day" : "days"}`)}</p>` : nothing}</section>`;
  };
  const quick = drillable(n) && !summary, known = quick && (!!f || ready), fresh = !!n.les && !m.wins; // fresh: practising starts with the lesson
  const plain = (name: string, run: () => void) => html`<md-text-button class="mid" @click=${run}>${name}</md-text-button>`, drill = L("Latihan cepat · 1 menit", "Speed drill · 1 min");
  const acts = parent ? html`<md-filled-button class="mid" href="#/latih/${id}">${icon("bolt", "icon")}${drill}</md-filled-button>${plain(L("Latihan biasa", "Practise untimed"), () => go({ t: "skill", id }))}`
    : known ? html`<md-filled-button class="mid" href="#/latih/${id}">${icon("bolt", "icon")}${drill}</md-filled-button>
      ${n.les ? html`<md-filled-tonal-button class="mid" @click=${() => go({ t: "skill", id, again: 1 })}>${L("Pelajari lagi", "Learn again")}</md-filled-tonal-button>` : nothing}${plain(L("Latihan biasa", "Practise untimed"), () => go({ t: "skill", id }))}`
    : quick ? html`<md-filled-button class="mid" @click=${() => go({ t: "skill", id })}>${icon("play", "icon")}${fresh ? trick ? L(`Pelajari · ${LESSON} menit`, `Learn · ${LESSON} min`) : L("Pelajari", "Learn") : L("Lanjut latihan", "Keep practising")}</md-filled-button>
      <md-filled-tonal-button class="mid" href="#/latih/${id}">${icon("bolt", "icon")}${L("Latihan cepat", "Speed drill")}</md-filled-tonal-button>${plain(L("Latihan biasa", "Practise untimed"), () => go({ t: "test", id }))}`
    : ready ? html`<md-filled-button class="mid" @click=${() => go({ t: "skill", id })}>${icon("play", "icon")}${L("Latihan lagi", "Practise again")}</md-filled-button>`
    : html`<md-filled-button class="mid" @click=${() => go({ t: "skill", id })}>${icon("play", "icon")}${fresh ? L("Pelajari", "Learn") : L("Latihan", "Practise")}</md-filled-button>${plain(L("Aku sudah bisa", "I can do this"), () => go({ t: "test", id }))}`;
  const draw = () => {
    if (!alive) return;
    render(html`<div class="skill detail">${top({ cls: "w2", back: parent ? `#/materi/${parent.id}` : trick ? "#/keterampilan/trik" : fact ? "#/keterampilan/fakta" : topic ? `#/topik/${topic.id}` : "#/topik", end: html`<md-icon-button href="#/graf/${parent?.id ?? id}" aria-label=${L("Lihat di peta", "Show on the map")} title=${L("Lihat di peta", "Show on the map")}>${icon("graph")}</md-icon-button>` })}
      <div class="pg w2"><div class="read">
        <header>${parent ? html`<a class="title-m" href="#/materi/${parent.id}">${icon("left")}${title(parent)}</a>` : trick ? html`<a class="title-m" href="#/keterampilan/trik">${L("Trik berhitung", "Math tricks")}</a>` : fact ? html`<a class="title-m" href="#/keterampilan/fakta">${L("Fakta hafalan", "Facts to remember")}</a>` : topic && title(topic) !== title(n) ? html`<a class="title-m" href="#/topik/${topic.id}">${title(topic)}</a>` : nothing}<h1 class="wide">${title(n)}</h1>
          <div class="kind label-l">${nodeKindBadge(n)}${n.auto ? html`<span>≤ ${n.auto.s.toLocaleString(lang === "en" ? "en-GB" : "id-ID")} ${L("dtk", "s")}</span>` : nothing}</div>
          <p class="state title-m">${f && st !== "refresh" ? html`${fluencyMark(f.state)}${fluencyName(f.state)}` : html`${mark(learner.status(id), m)}${stateName(learner.status(id))}`}${st === "learning" ? html`<span class="muted">${ofTotal(m.wins, m.need)}</span>` : nothing}</p></header>
        ${summary ? html`<section class="family"><h2 class="sec">${L("Grid kefasihan", "Fluency grid")}</h2>
          <p class="body-m muted">${summary}</p>
          ${fluencyGrid(g, learner, id, selected, k => { selected = k; draw(); })}
          <md-filled-tonal-button href="#/latih/${id}">${icon("bolt", "icon")}${L("Latih fakta lemah · 1 menit", "Practise weak facts · 1 min")}</md-filled-tonal-button>
        </section>` : nothing}
        ${made ? stage : nothing}
        ${lesson ? html`<section class="lesson"><p class="idea">${text(lesson.idea)}</p>
          ${lesson.rule && (!made || !trick) ? html`<div class="rule">${ruleParts(lesson.rule).map(x => html`<div class="scroll">${tex(x, true)}</div>`)}</div>` : nothing}
          ${lesson.g ? html`<div class="plot"></div>` : lesson.f ? html`<div class="pic">${svg(lesson.f)}</div>` : nothing}
          ${lesson.trap ? html`<p class="trap"><span role="img" aria-label=${L("Sering salah", "Common mistake")} title=${L("Sering salah", "Common mistake")}>${icon("warn")}</span><span>${text(lesson.trap)}</span></p>` : nothing}</section>` : nothing}
        ${missing ? html`<p class="body-l muted">${L("Penjelasan gagal dimuat. Periksa koneksimu.", "The explanation didn't load. Check your connection.")}</p>` : made ? nothing : example()}
      </div><div class="near"><div class="acts">${acts}</div>${time()}${links(L("Pelajari dulu", "Learn first"), n.req.filter((k) => k !== parent?.id))}${links(L("Dipakai untuk", "Used for"), opens.slice(0, 4))}</div></div>
      <div class="dock">${acts}</div></div>`, root);
  };
  await Promise.all([
    n.les ? loadLesson(id).then((x) => { lesson = x; }, () => { missing = true; }) : undefined,
    loadQuestions(id).then((qs) => { q = qs[0]; }, () => { missing = true; }),
  ]);
  if (lesson) q = (await loadQuestions(lesson.ex.split(".")[0]).catch(() => [])).find((x) => x.id === lesson!.ex) ?? q;
  made = q ? (await import("./film/tricks.ts")).film(q.id, q.v[0]) : undefined;
  draw();
  if (made) void import("./film/film.ts").then((x) => alive ? x.mountFilm(stage, made!) : undefined).then((x) => { if (alive) film = x; else x?.destroy(); });
  const host = root.querySelector<HTMLElement>(".plot");
  if (host && plots) plots().then((p) => { if (alive) plot = p.mountPlot(host, lesson!.g!); }); else host?.remove();
  return () => { alive = false; plot?.destroy(); film?.destroy(); };
}
