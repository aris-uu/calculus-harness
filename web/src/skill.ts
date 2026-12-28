// Materi: one skill. What it is, an example worked step by step, what it needs and what it opens, and practising it.
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import { html, nothing, render } from "lit";
import { key } from "./answers.ts";
import { pace } from "./basics.ts";
import { chart } from "./chart.ts";
import { isAtomic, loadGraph, loadLesson, loadQuestions, type Lesson, type PlotSpec, type Question } from "./data.ts";
import { L, lang, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import { able, learn } from "./learning.ts";
import { day, fluencyGrid, fluencyMark, fluencyName, go, gridSummary, mark, nodeKindBadge, ofTotal, secs, skillRow, stateName, top } from "./parts.ts";
import { svg, tex, text } from "./tex.ts";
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
  let lesson: Lesson | undefined, q: Question | undefined, missing = false, plot: { destroy(): void } | undefined, alive = true;
  const fl = learner.fluency(id), f = fl?.state === "no" ? undefined : fl; // how quick, once it goes right
  let shown = 0, at = -1;
  const why = new Set<number>();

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
  const acts = f && !summary ? html`<md-text-button class="mid" @click=${() => go({ t: "skill", id })}>${L("Latihan lagi", "Practise again")}</md-text-button><md-filled-button class="mid" @click=${() => go({ t: "warm", id })}>${icon("bolt", "icon")}${L("Latih 1 menit", "Practise 1 minute")}</md-filled-button>` : html`${ready ? html`<md-filled-button class="mid" @click=${() => go({ t: "skill", id })}>${icon("play", "icon")}${L("Latihan lagi", "Practise again")}</md-filled-button>`
    : html`<md-text-button class="mid" @click=${() => go({ t: "test", id })}>${L("Aku sudah bisa", "I can do this")}</md-text-button><md-filled-button class="mid" @click=${() => go({ t: "skill", id })}>${icon("play", "icon")}${L("Latihan", "Practise")}</md-filled-button>`}`;
  const draw = () => {
    if (!alive) return;
    render(html`<div class="skill detail">${top({ cls: "w2", back: parent ? `#/materi/${parent.id}` : topic ? `#/topik/${topic.id}` : "#/topik", end: html`<md-icon-button href="#/graf/${parent?.id ?? id}" aria-label=${L("Lihat di peta", "Show on the map")} title=${L("Lihat di peta", "Show on the map")}>${icon("graph")}</md-icon-button>` })}
      <div class="pg w2"><div class="read">
        <header>${parent ? html`<a class="title-m" href="#/materi/${parent.id}">${icon("left")}${title(parent)}</a>` : topic && title(topic) !== title(n) ? html`<a class="title-m" href="#/topik/${topic.id}">${title(topic)}</a>` : nothing}<h1 class="wide">${title(n)}</h1>
          <div class="kind label-l">${nodeKindBadge(n.kind)}${n.auto ? html`<span>≤ ${n.auto.s.toLocaleString(lang === "en" ? "en-GB" : "id-ID")} ${L("dtk", "s")}</span>` : nothing}</div>
          <p class="state title-m">${f && st !== "refresh" ? html`${fluencyMark(f.state)}${fluencyName(f.state)}` : html`${mark(learner.status(id), m)}${stateName(learner.status(id))}`}${st === "learning" ? html`<span class="muted">${ofTotal(m.wins, m.need)}</span>` : nothing}</p></header>
        ${summary ? html`<section class="family"><h2 class="sec">${L("Grid kefasihan", "Fluency grid")}</h2>
          <p class="body-m muted">${summary}</p>
          ${fluencyGrid(g, learner, id, selected, k => { selected = k; draw(); })}
          <md-filled-tonal-button @click=${() => go({ t: "warm", id })}>${icon("bolt", "icon")}${L("Latih fakta lemah · 1 menit", "Practise weak facts · 1 min")}</md-filled-tonal-button>
        </section>` : nothing}
        ${lesson ? html`<section class="lesson"><p class="idea">${text(lesson.idea)}</p>
          ${lesson.rule ? html`<div class="rule scroll">${tex(lesson.rule, true)}</div>` : nothing}
          ${lesson.g ? html`<div class="plot"></div>` : lesson.f ? html`<div class="pic">${svg(lesson.f)}</div>` : nothing}
          ${lesson.trap ? html`<p class="trap"><span role="img" aria-label=${L("Sering salah", "Common mistake")} title=${L("Sering salah", "Common mistake")}>${icon("warn")}</span><span>${text(lesson.trap)}</span></p>` : nothing}</section>` : nothing}
        ${missing ? html`<p class="body-l muted">${L("Penjelasan gagal dimuat. Periksa koneksimu.", "The explanation didn't load. Check your connection.")}</p>` : example()}
      </div><div class="near"><div class="acts">${acts}</div>${time()}${links(L("Pelajari dulu", "Learn first"), n.req.filter((k) => k !== parent?.id))}${links(L("Dipakai untuk", "Used for"), opens.slice(0, 4))}</div></div>
      <div class="dock">${acts}</div></div>`, root);
  };
  await Promise.all([
    n.les ? loadLesson(id).then((x) => { lesson = x; }, () => { missing = true; }) : undefined,
    loadQuestions(id).then((qs) => { q = qs[0]; }, () => { missing = true; }),
  ]);
  if (lesson) q = (await loadQuestions(lesson.ex.split(".")[0]).catch(() => [])).find((x) => x.id === lesson!.ex) ?? q;
  draw();
  const host = root.querySelector<HTMLElement>(".plot");
  if (host && plots) plots().then((p) => { if (alive) plot = p.mountPlot(host, lesson!.g!); }); else host?.remove();
  return () => { alive = false; plot?.destroy(); };
}
