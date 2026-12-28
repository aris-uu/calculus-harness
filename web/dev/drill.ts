// Dev only: opens every drill as a made-up student, without the sign-in and the first test. Run it on a port of its own: it uses that origin's storage.
import { loadGraph, loadQuestions } from "../src/data.ts";
import * as log from "../src/learn/log.ts";
import { pool } from "../src/learn/drill.ts";
import { learner } from "../src/learn/model.ts";

const NAME = "Drill", KEY = `calc-trainer.probe.v1:${NAME.toLowerCase()}`, DAY = 864e5;
localStorage.setItem("calc-trainer.users.v1", JSON.stringify({ on: true, names: [NAME] }));
localStorage.getItem(KEY) ?? localStorage.setItem(KEY, JSON.stringify({ seed: 1, started: Date.now(), events: [], done: true, paced: 1 }));
log.identity(() => KEY, () => JSON.parse(localStorage.getItem(KEY)!));
await log.start();
const g = await loadGraph(), app = document.getElementById("app")!;
const link = (id: string) => `<a href="/#/latih/${id}">${g.byId.get(id)!.en}</a>`;
const families = [...g.children.keys()], rest = g.nodes.filter(n => n.auto && !n.auto.group && !g.children.has(n.id));
app.innerHTML = `<p>${log.attempts().length} answers so far. ${pool(g, await learner(g)).length} skills and facts known.</p><h2>Mixed</h2><p><a href="/#/latih/campur">Mixed drill, known skills only</a></p><button id="know">Know the multiplication facts and 12 skills</button><button id="day">Pretend a day has passed</button><button id="reset">Start over</button>
<h2>Fact families</h2><p>${families.map(link).join(" ")}</p><h2>One fact, among its neighbours</h2><p>${families.map(f => link(g.children.get(f)!.at(-2)!)).join(" ")}</p>
<h2>Other skills</h2><p>${rest.map(n => link(n.id)).join(" ")}</p><p><a href="/#/keterampilan">Automaticity page</a></p>`;
/** Right answers from yesterday, without a time: known, but not fast yet. */
document.getElementById("know")!.onclick = async () => {
  for (const n of [g.byId.get("a_mulfact")!, ...rest.slice(0, 12)]) {
    const all = (await loadQuestions(n.id)).flatMap(q => q.v.map((item, v) => ({ q: q.id, v, item }))).slice(0, 3);
    all.forEach((x, i) => log.record({ ...x, id: `know-${n.id}-${i}-${Date.now()}`, t: Date.now() - DAY + i, skills: [n.id], out: "right", first: "right", help: 0, tries: 1, ms: 9000, mode: "practice", labelled: false }));
  }
  await new Promise(f => setTimeout(f, 500)); location.reload();
};
/** Every answer moves one day into the past. */
document.getElementById("day")!.onclick = async () => {
  const rows = log.attempts().map(a => ({ ...a, id: `${a.id}x`, t: a.t - DAY }));
  if (await log.clearLocal()) { rows.forEach(log.record); await new Promise(f => setTimeout(f, 500)); }
  location.reload();
};
document.getElementById("reset")!.onclick = async () => { await log.clearLocal(); location.reload(); };
