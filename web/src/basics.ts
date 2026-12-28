// Automaticity: count skills once, and show the facts inside each family separately.
import "@material/web/button/filled-tonal-button.js";
import { html, nothing, render } from "lit";
import { isAtomic, isSkill, loadGraph, type Graph } from "./data.ts";
import { pool } from "./learn/drill.ts";
import { L, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import type { Fluency, Learner } from "./learn/types.ts";
import { learn } from "./learning.ts";
import { fluencyGrid, fluencyMark, fluencyName, gridSummary, ofTotal, row, seconds, top } from "./parts.ts";
import { quickMinutes } from "./length.ts";
import { MOST } from "./speed.ts";
import { load } from "./store.ts";
import "./basics.css";

const ORDER: Fluency["state"][] = ["fluent", "can", "no"];
export const basics = (g: Graph, l: Learner) => g.nodes.filter((n) => isSkill(n) && !isAtomic(n)).map((n) => ({ n, f: l.fluency(n.id)! }));
/** Shares of the three states; the numbers stand next to it in words. */
export const speeds = (st: Fluency["state"][]) => html`<div class="track" aria-hidden="true">${ORDER.map((k) => { const n = st.filter((x) => x === k).length; return n ? html`<i class=${k === "fluent" ? "able" : k === "can" ? "placed" : "new"} style="flex-grow:${n}"></i>` : nothing; })}</div>`;
/** Thinking time of the last day, after the day before it. */
export const pace = (f: Fluency) => { const [was, now] = f.days.length > 1 ? f.days.slice(-2) : [undefined, f.days[0]]; return now ? seconds(now.ms, was?.ms) : undefined; };
const slower = (f: Fluency) => f.slow && f.days.some((d) => d.quick);

export async function show(root: HTMLElement) {
  const g = await loadGraph(), open = new Set<string>();
  const groups = g.nodes.filter(n => g.children.get(n.id)?.length);
  let group = groups[0], selected: string | undefined;
  let learner = await learn.learner(g), alive = true;
  const draw = () => {
    if (!alive) return;
    const test = load(), all = basics(g, learner), n = (s: Fluency["state"]) => all.filter((x) => x.f.state === s).length;
    const next = all.filter((x) => x.f.state === "can").sort((a, b) => +b.f.slow - +a.f.slow || (b.f.days.at(-1)?.t ?? 0) - (a.f.days.at(-1)?.t ?? 0)).slice(0, 4);
    const areas = g.strands.map((s) => ({ s, xs: all.filter((x) => x.n.strand === s.id).sort((a, b) => ORDER.indexOf(a.f.state) - ORDER.indexOf(b.f.state) || a.n.lv - b.n.lv) })).filter((x) => x.xs.length);
    render(html`<div class="basics">${top({ cls: "w2", back: "#/kemajuan" })}
      <div class="pg w2"><div class="col"><h1 class="wide">${L("Otomatisasi", "Automaticity")}</h1>
        <section class="total"><p><b class="wide">${n("fluent")}</b><span class="title-l">${L(`dari ${all.length} lancar`, `of ${all.length} fluent`)}</span></p>
          ${speeds(all.map((x) => x.f.state))}<p class="body-m muted">${L(`${n("can")} bisa, ${n("no")} belum`, `${n("can")} can do, ${n("no")} not yet`)}</p></section>
        ${test?.done && !test.paced ? html`<ul class="group">${row({ href: "#/cek/cepat", start: icon("bolt"), head: L("Ukur kecepatan", "Measure your speed"), end: L(`Maks. ${quickMinutes(MOST - (test.quick?.length ?? 0))} menit`, `Up to ${quickMinutes(MOST - (test.quick?.length ?? 0))} min`) })}</ul>` : nothing}
        ${pool(g, learner).length ? html`<ul class="group">${row({ href: "#/latih/campur", start: icon("shuffle"), head: L("Latihan campuran · 1 menit", "Mixed drill · 1 min"), sub: L(`Hanya dari ${pool(g, learner).length} yang sudah kamu bisa`, `Only from the ${pool(g, learner).length} you already know`) })}</ul>` : nothing}
        ${group ? html`<section class="grids"><h2 class="sec">${L("Grid kefasihan", "Fluency grids")}</h2>
          <div class="chips" role="group" aria-label=${L("Kelompok fakta", "Fact families")}>${groups.map(n => html`
            <button type="button" class="chip label-l" aria-pressed=${group === n} @click=${() => { group = n; selected = undefined; draw(); }}>
              <md-ripple></md-ripple>${group === n ? icon("check") : nothing}<span>${title(n)}</span>
            </button>`)}</div>
          <ul class="group">${row({ href: `#/materi/${group.id}`, head: title(group), sub: gridSummary(g, learner, group.id), end: icon("right") })}</ul>
          ${fluencyGrid(g, learner, group.id, selected, id => { selected = id; draw(); })}
          <md-filled-tonal-button href="#/latih/${group.id}">${icon("bolt", "icon")}${L("Latih fakta lemah · 1 menit", "Practise weak facts · 1 min")}</md-filled-tonal-button>
        </section>` : nothing}
        ${next.length ? html`<section><h2 class="sec">${L("Dilatih berikutnya", "Coming up")}</h2><ul class="group">${next.map(({ n, f }) => row({ href: `#/latih/${n.id}`, start: fluencyMark(f.state), head: title(n), sub: slower(f) ? L("Melambat", "Slowing down") : fluencyName(f.state), end: pace(f) }))}</ul></section>` : nothing}
      </div><div class="col"><section><h2 class="sec">${L("Lancar per bidang", "Fluent by area")}</h2><ul class="group">${areas.map(({ s, xs }) => {
        const on = open.has(s.id), k = xs.filter((x) => x.f.state === "fluent").length;
        return html`${row({ click: () => { on ? open.delete(s.id) : open.add(s.id); draw(); }, cls: on ? "on" : "", head: title(s), sub: speeds(xs.map((x) => x.f.state)), end: html`<span class="n">${ofTotal(k, xs.length)}</span><span class="turn ${on ? "on" : ""}">${icon("more")}</span>` })}
          ${on ? html`<li class="in"><md-filled-tonal-button class="area" href="#/latih/campur/${s.id}">${icon("bolt", "icon")}${L("Latih campuran bidang ini · 1 menit", "Mixed drill of this area · 1 min")}</md-filled-tonal-button><ul>${xs.map(({ n, f }) => html`<li class="pair"><a class="mini" href="#/materi/${n.id}"><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>${fluencyMark(f.state)}<span>${title(n)}</span></a><md-icon-button href="#/latih/${n.id}" aria-label=${L(`Latih 1 menit: ${title(n)}`, `Drill for 1 minute: ${title(n)}`)} title=${L("Latih 1 menit", "Drill for 1 minute")}>${icon("bolt")}</md-icon-button></li>`)}</ul></li>` : nothing}`;
      })}</ul></section></div></div></div>`, root);
  };
  draw();
  const stop = learn.changed(async () => { learner = await learn.learner(g); draw(); });
  return () => { alive = false; stop(); };
}
