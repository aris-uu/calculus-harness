// Kemajuan: what the student can do now, how that grew, what they once missed and now solve, and every answer with its key.
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import "@material/web/tabs/primary-tab.js";
import "@material/web/tabs/tabs.js";
import { html, nothing, render } from "lit";
import { given, key } from "./answers.ts";
import { basics, speeds } from "./basics.ts";
import { chart } from "./chart.ts";
import { isAtomic, loadGraph, loadQuestion, type Graph } from "./data.ts";
import { figuresIn, trusted } from "./figures.ts";
import { before } from "./home.ts";
import { L, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import type { Attempt, Learner, Status } from "./learn/types.ts";
import { DAY, learn, midnight, monday, thenNow } from "./learning.ts";
import { minutes } from "./length.ts";
import { cap, day, go, markOf, ofTotal, row, skillRow, track } from "./parts.ts";
import { load } from "./store.ts";
import { svg, tex, text } from "./tex.ts";
import "./progress.css";

const WEEK = 7 * DAY;
/** How many of the skills they can do now were already there at the end of each week. Without practice of their own they count from the start (first test). */
function growth(g: Graph, learner: Learner): { t: number; n: number }[] {
  const log = learn.attempts();
  if (!log.length) return [];
  const wins = new Map<string, number[]>();
  for (const a of log) if (a.first === "right" && a.help < 3) for (const s of a.skills) wins.set(s, [...(wins.get(s) ?? []), a.t]);
  const when = g.nodes.filter((n) => !isAtomic(n) && learner.known(n.id)).map((n) => { const w = wins.get(n.id); return w ? w[Math.min(w.length, learner.mastery(n.id).need) - 1] : 0; });
  const from = Math.max(monday(log[0].t).getTime(), monday().getTime() - 11 * WEEK), out: { t: number; n: number }[] = [];
  for (let t = from; t < Date.now(); t = monday(t + WEEK + DAY / 2).getTime()) out.push({ t, n: when.filter((x) => x < t + WEEK).length });
  return out;
}
interface Folds { open: Set<string>; flip: (k: string) => void }
/** Every area with its skills. links: to the student's own page of a skill; the admin page has none. */
export const areaList = (g: Graph, learner: Learner, { open, flip }: Folds, links = true) => html`<ul class="group">${g.strands.map((s) => {
  const ids = g.nodes.filter((n) => !isAtomic(n) && n.strand === s.id).map((n) => n.id), st = ids.map((i) => learner.status(i)), n = ids.filter((i) => learner.known(i)).length, any = st.some((x) => x !== "new" && x !== "unsure" && x !== "missing"), on = open.has(s.id);
  const skill = (i: string) => html`${markOf(learner, i)}<span>${title(g.byId.get(i)!)}</span>`;
  return html`${row({ click: () => flip(s.id), cls: on ? "on" : "", head: html`${title(s)}`, sub: any ? track(st) : undefined, end: html`${n ? html`<span class="n" aria-label=${ofTotal(n, ids.length)}>${n}/${ids.length}</span>` : nothing}<span class="turn ${on ? "on" : ""}">${icon("more")}</span>` })}
    ${on ? html`<li class="in"><ul>${sorted(g, learner, ids).map((i) => html`<li>${links ? html`<a class="mini" href="#/materi/${i}"><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>${skill(i)}</a>` : html`<div class="mini">${skill(i)}</div>`}</li>`)}</ul></li>` : nothing}`;
})}</ul>`;
/** Answers, newest first, by day; each opens to what was written and the key. */
export function answerList(g: Graph, part: Attempt[], { open, flip }: Folds, links = true) {
  const days = new Map<number, Attempt[]>(), today = midnight().getTime();
  for (const a of part) { const d = midnight(a.t).getTime(); days.set(d, [...(days.get(d) ?? []), a]); }
  return [...days].map(([d, as]) => html`<section><h2 class="sec">${d === today ? L("Hari ini", "Today") : cap(day(d, { weekday: "long", day: "numeric", month: "long" }))}</h2><ul class="group">${as.map((a) => {
    const on = open.has(a.id), ok = a.first === "right", word = ok ? L("Benar", "Right") : a.first === "skip" ? L("Dilewati", "Skipped") : a.out === "right" ? L("Benar setelah dicoba lagi", "Right after another try") : L("Belum tepat", "Not right");
    return html`${row({ click: () => flip(a.id), start: html`<span class="got ${ok ? "ok" : ""}" role="img" aria-label=${word} title=${word}>${icon(ok ? "check" : a.first === "skip" ? "remove" : a.out === "right" ? "refresh" : "close")}</span>`, head: html`<span class="ask">${text(a.item.p)}</span>`, end: html`<span class="turn ${on ? "on" : ""}">${icon("more")}</span>` })}
      ${on ? html`<li class="in full">${a.item.f ? svg(a.item.f) : nothing}
        ${a.lines?.length ? html`<div><h3 class="label-l">${links ? L("Langkahmu", "Your working") : L("Langkah", "Working")}</h3>${a.lines.map((x) => html`<div class="scroll">${tex(`\\displaystyle ${x.l} ${x.x}`)}</div>`)}</div>` : ok ? nothing : html`<div><h3 class="label-l">${links ? L("Jawabanmu", "Your answer") : L("Jawaban", "Answer")}</h3><div class="scroll">${given(a)}</div></div>`}
        <div><h3 class="label-l">${L("Kunci", "Solution")}</h3><div class="scroll">${key(a.item)}</div></div>
        <p class="chips">${a.skills.filter((s) => g.byId.has(s)).slice(0, 3).map((s) => links ? html`<a class="chip label-l" href="#/materi/${s}"><md-ripple></md-ripple><span>${title(g.byId.get(s)!)}</span></a>` : html`<span class="tag label-l">${title(g.byId.get(s)!)}</span>`)}</p></li>` : nothing}`;
  })}</ul></section>`);
}
type Tab = "now" | "log";
const PAGE = 20;
export async function show(root: HTMLElement, arg: string) {
  const g = await loadGraph();
  let learner = await learn.learner(g), alive = true, tab: Tab = arg === "riwayat" ? "log" : "now", at = -1, missed = false, upto = PAGE;
  const open = new Set<string>();
  const ownFigs = new Map<string, Set<string>>();
  const loadingFigs = new Set<string>();
  const safeAttempt = (a: Attempt): Attempt => {
    const raw = JSON.stringify(a.item);
    if (!/<svg|"f":/i.test(raw)) return a;
    const figs = ownFigs.get(a.q);
    if (!figs && !loadingFigs.has(a.q)) {
      loadingFigs.add(a.q);
      void loadQuestion(a.q).then((q) => ownFigs.set(a.q, figuresIn(q)), () => ownFigs.set(a.q, new Set())).finally(() => { if (alive) draw(); });
    }
    return { ...a, item: trusted(a.item, figs ?? new Set(), L("(gambar)", "(figure)")) };
  };
  const flip = (k: string) => { open.has(k) ? open.delete(k) : open.add(k); draw(); };

  const now = () => {
    const can = g.nodes.filter((n) => !isAtomic(n) && learner.known(n.id)).length, due = learner.due(), p = growth(g, learner), probe = load();
    const past = thenNow(learner), basic = basics(g, learner).map((x) => x.f.state), quick = basic.filter((x) => x === "fluent").length;
    const test = html`<ul class="group">${row(probe?.done ? { href: "#/hasil", start: icon("flag"), head: L("Hasil tes awal", "First test result"), end: icon("right") } : { href: "#/cek", start: icon("flag"), head: probe?.events.length ? L("Lanjutkan tes awal", "Continue the first test") : L("Tes awal", "First test"), end: minutes() })}</ul>`;
    if (!can && !learn.attempts().length) return html`<div class="pg blank"><h2 class="wide">${L("Belum ada latihan", "No practice yet")}</h2>${test}</div>`;
    return html`<div class="pg w2"><div class="col">
      ${due.length ? html`<section><h2 class="sec">${L("Perlu diulang", "Due for review")}<span class="aside">${due.length}</span></h2><ul class="group">${due.slice(0, 3).map((i) => skillRow(g, learner, i))}</ul>
        <md-filled-tonal-button class="mid full after" @click=${() => go({ t: "review" })}>${icon("refresh", "icon")}${due.length > 1 ? L("Ulang semua", "Review all") : L("Ulang sekarang", "Review now")}</md-filled-tonal-button></section>` : nothing}
      <section class="sum"><p><b class="wide">${can}</b><span class="title-l">${L("materi sudah bisa", can === 1 ? "skill you can do" : "skills you can do")}</span></p>
        ${p.length > 2 && p.at(-1)!.n - p[0].n > 2 ? chart(p.map((x, i) => ({ v: x.n, value: `${x.n}`, when: i === p.length - 1 ? L("Sekarang", "Now") : day(x.t + WEEK - DAY / 2) })), at, (i) => { if (i !== at) { at = i; draw(); } }) : nothing}</section>
      ${past.length ? html`<section><h2 class="sec">${L("Dulu dan sekarang", "Then and now")}</h2><div class="stack">${past.slice(0, 3).map(([a, b]) => before(safeAttempt(a), safeAttempt(b)))}</div></section>` : nothing}
    </div><div class="col">
      <section><h2 class="sec">${L("Per bidang", "By area")}</h2>${areaList(g, learner, { open, flip })}</section>
      ${basic.length ? html`<ul class="group">${row({ href: "#/keterampilan/peta", start: icon("bolt"), head: L("Peta kecepatan", "Speed map"), sub: speeds(basic), end: html`<span class="n">${L(`${quick} dari ${basic.length} lancar`, `${quick} of ${basic.length} fluent`)}</span>` })}</ul>` : nothing}
      ${test}
    </div></div>`;
  };

  const history = () => {
    const all = learn.attempts().filter((a) => !missed || a.first !== "right").slice().reverse(), part = all.slice(0, upto).map(safeAttempt);
    return html`<div class="pg log"><div class="join" role="group" aria-label=${L("Saring", "Filter")}>${([[false, L("Semua", "All")], [true, L("Yang salah", "Wrong")]] as const).map(([v, l]) => html`<button class="label-l" aria-pressed=${missed === v} @click=${() => { missed = v; upto = PAGE; draw(); }}><md-ripple></md-ripple>${l}</button>`)}</div>
      ${part.length ? answerList(g, part, { open, flip }) : html`<p class="body-l muted nothing">${missed ? L("Tidak ada yang salah", "None wrong") : L("Belum ada jawaban", "No answers yet")}</p>`}
      ${all.length > upto ? html`<md-filled-tonal-button class="mid full" @click=${() => { upto += PAGE; draw(); }}>${L("Lebih lama", "Older")}</md-filled-tonal-button>` : nothing}</div>`;
  };
  const TABS: [Tab, string][] = [["now", L("Sekarang", "Now")], ["log", L("Riwayat", "History")]];
  const draw = () => {
    if (!alive) return;
    render(html`<div class="prog"><h1 class="vh">${L("Kemajuan", "Progress")}</h1>
      <md-tabs aria-label=${L("Kemajuan", "Progress")} @change=${(e: Event) => { const t = TABS[(e.target as unknown as { activeTabIndex: number }).activeTabIndex]?.[0]; if (t && t !== tab) { tab = t; draw(); scrollTo(0, 0); } }}>
        ${TABS.map(([id, l]) => html`<md-primary-tab id="tab-${id}" aria-controls="panel" ?active=${tab === id}>${l}</md-primary-tab>`)}</md-tabs>
      <div id="panel" role="tabpanel" aria-labelledby="tab-${tab}">${tab === "now" ? now() : history()}</div></div>`, root);
  };
  draw();
  const stop = learn.changed(async () => { learner = await learn.learner(g); draw(); });
  return () => { alive = false; stop(); };
}
const RANK: Status[] = ["learning", "missing", "unsure", "refresh", "can", "held", "placed", "new"];
/** In progress first, untouched last; otherwise in teaching order. */
const sorted = (g: Graph, learner: Learner, ids: string[]) => [...ids].sort((a, b) => RANK.indexOf(learner.status(a)) - RANK.indexOf(learner.status(b)) || g.byId.get(a)!.lv - g.byId.get(b)!.lv);
