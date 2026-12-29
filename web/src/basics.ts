// Automaticity. One page to start from: a trick to learn next, or a drill of what is known. Behind it, a page each for
// the mental-math tricks (keterampilan/trik), the number facts (keterampilan/fakta) and the other skills by area (keterampilan/bidang).
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import { html, nothing, render } from "lit";
import { isAtomic, isProcSkill, isSkill, loadGraph, type Graph } from "./data.ts";
import { drillable, pool } from "./learn/drill.ts";
import { L, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import type { Fluency, Learner } from "./learn/types.ts";
import { learn } from "./learning.ts";
import { fluencyGrid, fluencyMark, fluencyName, go, gridSummary, ofTotal, row, seconds, top } from "./parts.ts";
import { quickMinutes } from "./length.ts";
import { MOST } from "./speed.ts";
import { load } from "./store.ts";
import { tex } from "./tex.ts";
import { FACT_SETS, LESSON, nextTrick, SETS, standaloneFacts, tricks } from "./tricks.ts";
import "./basics.css";

const ORDER: Fluency["state"][] = ["fluent", "can", "no"];
export const basics = (g: Graph, l: Learner) => g.nodes.filter((n) => isSkill(n) && !isAtomic(n)).map((n) => ({ n, f: l.fluency(n.id)! }));
/** Shares of the three states; the numbers stand next to it in words. */
export const speeds = (st: Fluency["state"][]) => html`<div class="track" aria-hidden="true">${ORDER.map((k) => { const n = st.filter((x) => x === k).length; return n ? html`<i class=${k === "fluent" ? "able" : k === "can" ? "placed" : "new"} style="flex-grow:${n}"></i>` : nothing; })}</div>`;
/** Thinking time of the last day, after the day before it. */
export const pace = (f: Fluency) => { const [was, now] = f.days.length > 1 ? f.days.slice(-2) : [undefined, f.days[0]]; return now ? seconds(now.ms, was?.ms) : undefined; };
const slower = (f: Fluency) => f.slow && f.days.some((d) => d.quick);
const TRICKS = L("Trik berhitung", "Math tricks"), FACTS = L("Fakta hafalan", "Facts to remember"), REST = L("Keterampilan hitung", "Procedural skills");

export async function show(root: HTMLElement, view = "") {
  const g = await loadGraph(), open = new Set<string>(), groups = g.nodes.filter((n) => g.children.get(n.id)?.length), all = tricks(g), factList = standaloneFacts(g);
  let group = groups[0], selected: string | undefined, learner = await learn.learner(g), alive = true;
  let filter: "new" | "known" | "all" = all.some((n) => !learner.known(n.id)) ? "new" : "all";
  let factFilter: "new" | "known" | "all" = factList.some((n) => !learner.known(n.id)) ? "new" : "all";

  const home = () => {
    const test = load(), xs = basics(g, learner), n = (s: Fluency["state"]) => xs.filter((x) => x.f.state === s).length;
    const next = nextTrick(g, learner), known = pool(g, learner).length;
    return html`${top({ cls: "w2", back: "#/kemajuan" })}
      <div class="pg w2"><div class="col"><h1 class="wide">${L("Otomatisasi", "Automaticity")}</h1>
        <section class="total"><p><b class="wide">${n("fluent")}</b><span class="title-l">${L(`dari ${xs.length} lancar`, `of ${xs.length} fluent`)}</span></p>${speeds(xs.map((x) => x.f.state))}</section>
        ${next ? html`<section class="fresh"><h2 class="title-s">${L(`Trik baru · ${LESSON} menit`, `New trick · ${LESSON} min`)}</h2>
          <a href="#/materi/${next.id}"><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring><span class="ex">${tex(next.auto!.trick!.ex)}</span><span class="headline-s">${title(next)}</span></a>
          <div class="do"><md-text-button href="#/keterampilan/trik">${L("Pilih yang lain", "Pick another")}</md-text-button><md-filled-button @click=${() => go({ t: "skill", id: next.id })}>${L("Pelajari", "Learn")}</md-filled-button></div></section>` : nothing}
      </div><div class="col">
        ${known ? html`<ul class="group">${row({ href: "#/latih/campur", start: icon("play"), head: L("Latihan cepat", "Speed drill"), sub: L(`Dari ${known} yang sudah kamu bisa · 1 menit`, `From the ${known} you know · 1 min`) })}</ul>` : nothing}
        ${test?.done && !test.paced ? html`<ul class="group">${row({ href: "#/cek/cepat", start: icon("timer"), head: L("Ukur kecepatan", "Measure your speed"), end: L(`Maks. ${quickMinutes(MOST - (test.quick?.length ?? 0))} menit`, `Up to ${quickMinutes(MOST - (test.quick?.length ?? 0))} min`) })}</ul>` : nothing}
        <ul class="group">
          ${row({ href: "#/keterampilan/trik", start: icon("route"), head: TRICKS, sub: L(`${all.filter((x) => learner.known(x.id)).length} dari ${all.length} sudah dipelajari`, `${all.filter((x) => learner.known(x.id)).length} of ${all.length} learned`), end: icon("right") })}
          ${row({ href: "#/keterampilan/fakta", start: icon("bookmark"), head: FACTS, sub: L(`${factList.filter((x) => learner.known(x.id)).length} dari ${factList.length} fakta · 5 tabel hitungan`, `${factList.filter((x) => learner.known(x.id)).length} of ${factList.length} facts · 5 number grids`), end: icon("right") })}
          ${row({ href: "#/keterampilan/bidang", start: icon("bolt"), head: REST, sub: L("Per bidang", "By area"), end: icon("right") })}</ul>
      </div></div>`;
  };

  const trickList = () => {
    const known = all.filter((n) => learner.known(n.id)), shown = filter === "all" ? all : all.filter((n) => learner.known(n.id) === (filter === "known"));
    const chip = (k: typeof filter, name: string) => html`<button type="button" class="chip label-l" aria-pressed=${filter === k} @click=${() => { filter = k; draw(); }}><md-ripple></md-ripple>${filter === k ? icon("check") : nothing}<span>${name}</span></button>`;
    return html`${top({ back: "#/keterampilan" })}
      <div class="pg"><h1 class="wide">${TRICKS}</h1>
        ${known.length ? html`<div class="drill-all"><md-filled-button class="mid" href="#/latih/campur/trik">${icon("bolt", "icon")}${L(`Latih semua yang dipelajari (${known.length}) · 1 menit`, `Drill all learned (${known.length}) · 1 min`)}</md-filled-button></div>` : nothing}
        <div class="chips" role="group" aria-label=${L("Saring", "Filter")}>${chip("new", L(`Belum dipelajari ${all.length - known.length}`, `Not learned ${all.length - known.length}`))}${chip("known", L(`Sudah ${known.length}`, `Learned ${known.length}`))}${chip("all", L("Semua", "All"))}</div>
        ${SETS.map(([s, name]) => { const xs = shown.filter((n) => n.auto!.trick!.set === s); return xs.length ? html`<section><h2 class="sec">${name}</h2><ul class="group tricks">${xs.map((n) => html`<li>
          <a class="row" href="#/materi/${n.id}"><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring><span class="lead">${fluencyMark(learner.fluency(n.id)!.state)}</span><span class="txt"><span class="head">${title(n)}</span><span class="sub">${tex(n.auto!.trick!.ex)}</span></span></a>
          ${learner.known(n.id) ? html`<md-filled-tonal-button href="#/latih/${n.id}" aria-label=${L(`Latih: ${title(n)}`, `Drill: ${title(n)}`)}>${L("Latih", "Drill")}</md-filled-tonal-button>`
            : html`<md-filled-tonal-button aria-label=${L(`Pelajari: ${title(n)}`, `Learn: ${title(n)}`)} @click=${() => go({ t: "skill", id: n.id })}>${L("Pelajari", "Learn")}</md-filled-tonal-button>`}</li>`)}</ul></section>` : nothing; })}
        ${shown.length ? nothing : html`<p class="body-l muted">${filter === "known" ? L("Belum ada yang dipelajari.", "None learned yet.") : L("Semua sudah dipelajari.", "All of them are learned.")}</p>`}
      </div>`;
  };

  const facts = () => {
    const knownFacts = factList.filter((n) => learner.known(n.id)), shownFacts = factFilter === "all" ? factList : factList.filter((n) => learner.known(n.id) === (factFilter === "known"));
    const chip = (k: typeof factFilter, name: string) => html`<button type="button" class="chip label-l" aria-pressed=${factFilter === k} @click=${() => { factFilter = k; draw(); }}><md-ripple></md-ripple>${factFilter === k ? icon("check") : nothing}<span>${name}</span></button>`;
    return html`${top({ back: "#/keterampilan" })}
      <div class="pg"><h1 class="wide">${FACTS}</h1>
        ${group ? html`<section class="grids"><h2 class="sec">${L("Tabel hitungan dasar", "Number grids")}</h2>
          <div class="chips" role="group" aria-label=${L("Kelompok fakta", "Fact families")}>${groups.map((n) => html`
            <button type="button" class="chip label-l" aria-pressed=${group === n} @click=${() => { group = n; selected = undefined; draw(); }}>
              <md-ripple></md-ripple>${group === n ? icon("check") : nothing}<span>${title(n)}</span>
            </button>`)}</div>
          <ul class="group">${row({ href: `#/materi/${group.id}`, head: title(group), sub: gridSummary(g, learner, group.id), end: icon("right") })}</ul>
          ${fluencyGrid(g, learner, group.id, selected, (id) => { selected = id; draw(); })}
          <md-filled-tonal-button href="#/latih/${group.id}">${icon("bolt", "icon")}${L("Latih fakta lemah · 1 menit", "Practise weak facts · 1 min")}</md-filled-tonal-button>
        </section>` : nothing}
        ${factList.length ? html`<section class="grids"><h2 class="sec">${L("Fakta yang perlu dihafal", "Facts to memorize")}</h2>
          ${knownFacts.length ? html`<div class="drill-all"><md-filled-button class="mid" href="#/latih/campur/fakta">${icon("bolt", "icon")}${L(`Latih semua fakta (${knownFacts.length}) · 1 menit`, `Drill all facts (${knownFacts.length}) · 1 min`)}</md-filled-button></div>` : nothing}
          <div class="chips" role="group" aria-label=${L("Saring fakta", "Filter facts")}>${chip("new", L(`Belum dihafal ${factList.length - knownFacts.length}`, `Not learned ${factList.length - knownFacts.length}`))}${chip("known", L(`Sudah ${knownFacts.length}`, `Learned ${knownFacts.length}`))}${chip("all", L("Semua", "All"))}</div>
          ${FACT_SETS.map(([s, name]) => { const xs = shownFacts.filter((n) => n.auto!.fact!.set === s); return xs.length ? html`<section><h3 class="sec">${name}</h3><ul class="group tricks">${xs.map((n) => html`<li>
            <a class="row" href="#/materi/${n.id}"><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring><span class="lead">${fluencyMark(learner.fluency(n.id)!.state)}</span><span class="txt"><span class="head">${title(n)}</span><span class="sub">${tex(n.auto!.fact!.ex)}</span></span></a>
            ${learner.known(n.id) ? html`<md-filled-tonal-button href="#/latih/${n.id}" aria-label=${L(`Latih: ${title(n)}`, `Drill: ${title(n)}`)}>${L("Latih", "Drill")}</md-filled-tonal-button>`
              : html`<md-filled-tonal-button aria-label=${L(`Pelajari: ${title(n)}`, `Learn: ${title(n)}`)} @click=${() => go({ t: "skill", id: n.id })}>${L("Pelajari", "Learn")}</md-filled-tonal-button>`}</li>`)}</ul></section>` : nothing; })}
          ${shownFacts.length ? nothing : html`<p class="body-l muted">${factFilter === "known" ? L("Belum ada yang dihafal.", "None learned yet.") : L("Semua sudah dihafal.", "All of them are learned.")}</p>`}
        </section>` : nothing}
      </div>`;
  };

  const others = () => {
    const xs = basics(g, learner).filter((x) => isProcSkill(x.n) && !g.children.get(x.n.id)?.length);
    const next = xs.filter((x) => x.f.state === "can").sort((a, b) => +b.f.slow - +a.f.slow || (b.f.days.at(-1)?.t ?? 0) - (a.f.days.at(-1)?.t ?? 0)).slice(0, 4);
    const areas = g.strands.map((s) => ({ s, xs: xs.filter((x) => x.n.strand === s.id).sort((a, b) => ORDER.indexOf(a.f.state) - ORDER.indexOf(b.f.state) || a.n.lv - b.n.lv) })).filter((x) => x.xs.length);
    return html`${top({ back: "#/keterampilan" })}
      <div class="pg"><h1 class="wide">${REST}</h1>
        ${next.length ? html`<section><h2 class="sec">${L("Dilatih berikutnya", "Coming up")}</h2><ul class="group">${next.map(({ n, f }) => row({ href: `#/latih/${n.id}`, start: fluencyMark(f.state), head: title(n), sub: slower(f) ? L("Melambat", "Slowing down") : fluencyName(f.state), end: pace(f) }))}</ul></section>` : nothing}
        <section><h2 class="sec">${L("Lancar per bidang", "Fluent by area")}</h2><ul class="group">${areas.map(({ s, xs }) => {
          const on = open.has(s.id), k = xs.filter((x) => x.f.state === "fluent").length;
          return html`${row({ click: () => { on ? open.delete(s.id) : open.add(s.id); draw(); }, cls: on ? "on" : "", head: title(s), sub: speeds(xs.map((x) => x.f.state)), end: html`<span class="n">${ofTotal(k, xs.length)}</span><span class="turn ${on ? "on" : ""}">${icon("more")}</span>` })}
            ${on ? html`<li class="in"><md-filled-tonal-button class="area" href="#/latih/campur/${s.id}">${icon("bolt", "icon")}${L("Latih campuran bidang ini · 1 menit", "Mixed drill of this area · 1 min")}</md-filled-tonal-button><ul>${xs.map(({ n, f }) => html`<li class="pair"><a class="mini" href="#/materi/${n.id}"><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>${fluencyMark(f.state)}<span>${title(n)}</span></a>${drillable(n) ? html`<md-icon-button href="#/latih/${n.id}" aria-label=${L(`Latih 1 menit: ${title(n)}`, `Drill for 1 minute: ${title(n)}`)} title=${L("Latih 1 menit", "Drill for 1 minute")}>${icon("bolt")}</md-icon-button>` : nothing}</li>`)}</ul></li>` : nothing}`;
        })}</ul></section></div>`;
  };

  const page = ({ trik: trickList, fakta: facts, bidang: others } as Record<string, typeof home>)[view] ?? home;
  const draw = () => { if (alive) render(html`<div class="basics">${page()}</div>`, root); };
  draw();
  const stop = learn.changed(async () => { learner = await learn.learner(g); draw(); });
  return () => { alive = false; stop(); };
}
