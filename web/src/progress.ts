// Kemajuan: what the student can do now, how that grew, what they once missed and now solve, and every answer with its key.
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import "@material/web/tabs/primary-tab.js";
import "@material/web/tabs/tabs.js";
import { html, nothing, render, svg as svgt } from "lit";
import { given, key } from "./answers.ts";
import { loadGraph, type Graph } from "./data.ts";
import { before } from "./home.ts";
import { L, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import type { Attempt, Learner, SkillState } from "./learn/types.ts";
import { able, DAY, learn, midnight, monday } from "./learning.ts";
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
  const when = g.nodes.filter((n) => able(learner.state(n.id))).map((n) => { const w = wins.get(n.id); return w ? w[Math.min(w.length, learner.mastery(n.id).need) - 1] : 0; });
  const from = Math.max(monday(log[0].t).getTime(), monday().getTime() - 11 * WEEK), out: { t: number; n: number }[] = [];
  for (let t = from; t < Date.now(); t = monday(t + WEEK + DAY / 2).getTime()) out.push({ t, n: when.filter((x) => x < t + WEEK).length });
  return out;
}
/** A line through the weeks, with its first and last value written on it; the others on hover, touch or arrow keys. */
function chart(p: { t: number; n: number }[], at: number, move: (i: number) => void) {
  const lo = p[0].n, hi = p.at(-1)!.n, X = (i: number) => (i / (p.length - 1)) * 100, Y = (n: number) => 88 - ((n - lo) / Math.max(1, hi - lo)) * 76;
  const pick = (e: PointerEvent) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); move(Math.max(0, Math.min(p.length - 1, Math.round(((e.clientX - r.left) / r.width) * (p.length - 1))))); };
  const i = at < 0 ? p.length - 1 : at;
  return html`<figure class="chart" tabindex="0" role="img" aria-label=${p.map((x) => `${day(x.t)}: ${x.n}`).join(", ")}
      @keydown=${(e: KeyboardEvent) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); move(Math.max(0, Math.min(p.length - 1, i + d))); } }}>
    <div class="area" @pointermove=${pick} @pointerdown=${pick} @pointerleave=${() => move(-1)}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${svgt`<path d=${"M" + p.map((x, k) => `${X(k)} ${Y(x.n)}`).join("L")}/>`}${at >= 0 ? svgt`<path class="at" d="M${X(i)} 0V100"/>` : nothing}</svg>
      <i style="left:${X(i)}%;top:${Y(p[i].n)}%"></i>
      ${at >= 0 ? html`<span class="tip label-l" style="left:clamp(40px, ${X(i)}%, calc(100% - 40px))"><b>${p[i].n}</b> ${day(Math.min(Date.now(), p[i].t + WEEK - DAY / 2))}</span>` : nothing}
    </div>
    <figcaption class="body-m"><span>${day(p[0].t)} · ${lo}</span><span>${L("Sekarang", "Now")} · ${hi}</span></figcaption></figure>`;
}

type Tab = "now" | "log";
const PAGE = 20;
export async function show(root: HTMLElement, arg: string) {
  const g = await loadGraph();
  let learner = await learn.learner(g), alive = true, tab: Tab = arg === "riwayat" ? "log" : "now", at = -1, missed = false, upto = PAGE;
  const open = new Set<string>();
  const flip = (k: string) => { open.has(k) ? open.delete(k) : open.add(k); draw(); };

  const now = () => {
    const can = g.nodes.filter((n) => able(learner.state(n.id))).length, due = learner.due(), p = growth(g, learner), probe = load();
    const strands = g.strands.map((s) => { const ids = g.nodes.filter((n) => n.strand === s.id).map((n) => n.id), st = ids.map((i) => learner.state(i)); return { s, ids, st, n: st.filter(able).length, any: st.some((x) => x !== "new") }; });
    const past = learner.thenAndNow().slice().reverse().flatMap((a) => { const b = learner.attempts(a.skills[0]).filter((x) => x.t > a.t && x.first === "right").at(-1); return b ? [[a, b]] : []; });
    const test = html`<ul class="group">${row(probe?.done ? { href: "#/hasil", start: icon("flag"), head: L("Hasil tes awal", "First test result"), end: icon("right") } : { href: "#/cek", start: icon("flag"), head: probe?.events.length ? L("Lanjutkan tes awal", "Continue the first test") : L("Tes awal", "First test"), sub: L("12–20 soal · 15 mnt", "12–20 questions · 15 min"), end: icon("right") })}</ul>`;
    if (!can && !learn.attempts().length) return html`<div class="pg blank"><h2 class="wide">${L("Belum ada catatan", "Nothing recorded yet")}</h2>${test}</div>`;
    return html`<div class="pg w2"><div class="col">
      <section class="sum"><p><b class="wide">${can}</b><span class="title-l">${L("materi bisa", can === 1 ? "skill you can do" : "skills you can do")}</span></p>
        ${p.length > 2 && p.at(-1)!.n - p[0].n > 2 ? chart(p, at, (i) => { if (i !== at) { at = i; draw(); } }) : nothing}</section>
      ${due.length ? html`<section><h2 class="sec">${L("Waktunya diulang", "Due again")}<span class="aside">${due.length}</span></h2><ul class="group">${due.slice(0, 3).map((i) => skillRow(g, learner, i))}</ul>
        <md-filled-tonal-button class="mid full after" @click=${() => go({ t: "review" })}>${icon("refresh", "icon")}${L("Ulang sekarang", "Review now")}</md-filled-tonal-button></section>` : nothing}
      ${past.length ? html`<section><h2 class="sec">${L("Dulu dan sekarang", "Then and now")}</h2><div class="stack">${past.slice(0, 3).map(([a, b]) => before(a, b))}</div></section>` : nothing}
    </div><div class="col">
      <section><h2 class="sec">${L("Menurut bidang", "By area")}</h2><ul class="group">${strands.map(({ s, ids, st, n, any }) => {
        const on = open.has(s.id);
        return html`${row({ click: () => flip(s.id), cls: on ? "on" : "", head: html`${title(s)}`, sub: any ? track(st) : undefined, end: html`${n ? html`<span class="n" aria-label=${ofTotal(n, ids.length)}>${n}/${ids.length}</span>` : nothing}<span class="turn ${on ? "on" : ""}">${icon("more")}</span>` })}
          ${on ? html`<li class="in"><ul>${sorted(g, learner, ids).map((i) => html`<li><a class="mini" href="#/materi/${i}"><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>${markOf(learner, i)}<span>${title(g.byId.get(i)!)}</span></a></li>`)}</ul></li>` : nothing}`;
      })}</ul></section>
      ${test}
    </div></div>`;
  };

  const history = () => {
    const all = learn.attempts().filter((a) => !missed || a.first !== "right").slice().reverse(), part = all.slice(0, upto), days = new Map<number, Attempt[]>();
    for (const a of part) { const d = midnight(a.t).getTime(); days.set(d, [...(days.get(d) ?? []), a]); }
    const today = midnight().getTime();
    return html`<div class="pg log"><div class="chips" role="group" aria-label=${L("Saring", "Filter")}>${([[false, L("Semua", "All")], [true, L("Yang meleset", "Missed")]] as const).map(([v, l]) => html`<button class="chip label-l" aria-pressed=${missed === v} @click=${() => { missed = v; upto = PAGE; draw(); }}>${l}</button>`)}</div>
      ${days.size ? [...days].map(([d, as]) => html`<section><h2 class="sec">${d === today ? L("Hari ini", "Today") : cap(day(d, { weekday: "long", day: "numeric", month: "long" }))}</h2><ul class="group">${as.map((a) => {
        const on = open.has(a.id), ok = a.first === "right", word = ok ? L("Benar", "Right") : a.first === "skip" ? L("Dilewati", "Skipped") : a.out === "right" ? L("Benar setelah dicoba lagi", "Right after another try") : L("Belum tepat", "Not right");
        return html`${row({ click: () => flip(a.id), start: html`<span class="res ${ok ? "ok" : ""}" role="img" aria-label=${word} title=${word}>${icon(ok ? "check" : a.first === "skip" ? "remove" : a.out === "right" ? "refresh" : "close")}</span>`, head: html`<span class="ask">${text(a.item.p)}</span>`, end: html`<span class="turn ${on ? "on" : ""}">${icon("more")}</span>` })}
          ${on ? html`<li class="in full">${a.item.f ? svg(a.item.f) : nothing}
            ${a.lines?.length ? html`<div><h3 class="label-l">${L("Langkahmu", "Your working")}</h3>${a.lines.map((x) => html`<div class="scroll">${tex(`\\displaystyle ${x.l} ${x.x}`)}</div>`)}</div>` : ok ? nothing : html`<div><h3 class="label-l">${L("Jawabanmu", "Your answer")}</h3><div class="scroll">${given(a)}</div></div>`}
            <div><h3 class="label-l">${L("Kunci", "Key")}</h3><div class="scroll">${key(a.item)}</div></div>
            <p class="to">${a.skills.filter((s) => g.byId.has(s)).slice(0, 3).map((s) => html`<a class="chip label-l" href="#/materi/${s}">${title(g.byId.get(s)!)}</a>`)}</p></li>` : nothing}`;
      })}</ul></section>`) : html`<p class="body-l muted nothing">${missed ? L("Tidak ada yang meleset", "Nothing missed") : L("Belum ada jawaban", "No answers yet")}</p>`}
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
const RANK: SkillState[] = ["learning", "refresh", "can", "held", "new"];
/** In progress first, untouched last; otherwise in teaching order. */
const sorted = (g: Graph, learner: Learner, ids: string[]) => [...ids].sort((a, b) => RANK.indexOf(learner.state(a)) - RANK.indexOf(learner.state(b)) || g.byId.get(a)!.lv - g.byId.get(b)!.lv);
