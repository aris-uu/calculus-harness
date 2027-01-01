import { heatmap } from "./heatmap.ts";
import { isMemory } from "./learn/modes.ts";
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import { html, nothing, render } from "lit";
import { loadGraph } from "./data.ts";
import { pool } from "./learn/drill.ts";
import { L, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import { basicSkills as basics } from "./learn/model.ts";
import type { Fluency } from "./learn/types.ts";
import { learn } from "./learning.ts";
import { fluencyMark, go, row, seconds, top } from "./parts.ts";
import { tex } from "./tex.ts";
import { SETS, tricks } from "./tricks.ts";
import "./basics.css";

const ORDER: Fluency["state"][] = ["fluent", "can", "no"];
export { basics };
/** Shares of the three states; the numbers stand next to it in words. */
export const speeds = (st: Fluency["state"][]) => html`<div class="track" aria-hidden="true">${ORDER.map((k) => { const n = st.filter((x) => x === k).length; return n ? html`<i class=${k === "fluent" ? "able" : k === "can" ? "placed" : "new"} style="flex-grow:${n}"></i>` : nothing; })}</div>`;
/** Thinking time of the last day, after the day before it. */
export const pace = (f: Fluency) => { const [was, now] = f.days.length > 1 ? f.days.slice(-2) : [undefined, f.days[0]]; return now ? seconds(now.ms, was?.ms) : undefined; };
const TRICKS = L("Trik berhitung", "Math tricks");

export async function show(root: HTMLElement, view = "") {
  const g = await loadGraph(), all = tricks(g), factList = g.nodes.filter(isMemory);
  let learner = await learn.learner(g), alive = true;
  let filter: "new" | "known" | "all" = all.some((n) => !learner.known(n.id)) ? "new" : "all";
  const [section, ...parts] = view.split("/"), family = parts.join("/") || undefined;
  const map = () => html`${top({cls:"w2",back:"#/kemajuan"})}<div class="pg w2"><h1 class="wide">${L("Peta kecepatan","Speed map")}</h1>${heatmap(g, learner, family)}</div>`;
  const home = () => html`${top({cls:"w2",back:"#/kemajuan"})}
    <div class="pg w2"><h1 class="wide">${L("Latihan cepat","Speed drills")}</h1>
      ${heatmap(g, learner)}
      <ul class="group">
        ${pool(g, learner).length ? row({href:"#/latih/campur",start:icon("bolt"),head:L("Latihan campuran","Mixed drill"),end:L("1 menit","1 min")}) : nothing}
        ${row({href:"#/keterampilan/fakta",start:icon("bookmark"),head:L("Hafalan","Recall"),end:icon("right")})}
        ${row({href:"#/keterampilan/trik",start:icon("route"),head:TRICKS,end:icon("right")})}
      </ul>
    </div>`;

  const trickList = () => {
    const known = all.filter((n) => learner.known(n.id)), shown = filter === "all" ? all : all.filter((n) => learner.known(n.id) === (filter === "known"));
    const chip = (k: typeof filter, name: string) => html`<button type="button" class="chip label-l" aria-pressed=${filter === k} @click=${() => { filter = k; draw(); }}><md-ripple></md-ripple>${filter === k ? icon("check") : nothing}<span>${name}</span></button>`;
    return html`${top({ back: "#/keterampilan" })}
      <div class="pg"><h1 class="wide">${TRICKS}</h1>
        <div class="chips" role="group" aria-label=${L("Saring", "Filter")}>${chip("new", L(`Belum dipelajari ${all.length - known.length}`, `Not learned ${all.length - known.length}`))}${chip("known", L(`Sudah ${known.length}`, `Learned ${known.length}`))}${chip("all", L("Semua", "All"))}</div>
        ${SETS.map(([s, name]) => { const xs = shown.filter((n) => n.auto!.trick!.set === s); return xs.length ? html`<section><h2 class="sec">${name}</h2><ul class="group tricks">${xs.map((n) => html`<li>
          <a class="row" href="#/materi/${n.id}"><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring><span class="lead">${fluencyMark(learner.fluency(n.id)!.state)}</span><span class="txt"><span class="head">${title(n)}</span><span class="sub">${tex(n.auto!.trick!.ex)}</span></span></a>
          ${learner.known(n.id) ? html`<md-filled-tonal-button @click=${() => go({t:"skill",id:n.id})} aria-label=${L(`Latih: ${title(n)}`, `Drill: ${title(n)}`)}>${L("Latih", "Drill")}</md-filled-tonal-button>`
            : html`<md-filled-tonal-button aria-label=${L(`Pelajari: ${title(n)}`, `Learn: ${title(n)}`)} @click=${() => go({ t: "skill", id: n.id })}>${L("Pelajari", "Learn")}</md-filled-tonal-button>`}</li>`)}</ul></section>` : nothing; })}
        ${shown.length ? nothing : html`<p class="body-l muted">${filter === "known" ? L("Belum ada yang dipelajari.", "None learned yet.") : L("Semua sudah dipelajari.", "All of them are learned.")}</p>`}
      </div>`;
  };

  const facts = () => html`${top({back:"#/keterampilan"})}
    <div class="pg"><h1 class="wide">${L("Hafalan","Recall")}</h1>
      <md-filled-button class="mid" href="#/hafalan">${L("Ulangi kartu","Review cards")}</md-filled-button>
      ${g.strands.map(s => {
        const xs = factList.filter(n => n.strand === s.id);
        return xs.length ? html`<section><h2 class="sec">${title(s)}</h2><ul class="group">
          ${xs.map(n => row({href:`#/hafalan/${n.id}`,head:title(n),end:icon("right")}))}
        </ul></section>` : nothing;
      })}
    </div>`;
  const page = ({ trik: trickList, fakta: facts, bidang: map, peta: map } as Record<string, typeof home>)[section] ?? home;
  const draw = () => { if (alive) render(html`<div class="basics">${page()}</div>`, root); };
  draw();
  const stop = learn.changed(async () => { learner = await learn.learner(g); draw(); });
  return () => { alive = false; stop(); };
}
