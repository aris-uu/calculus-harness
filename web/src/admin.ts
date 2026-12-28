// Kelola: everyone's progress, one student in detail, and the texts (editor.ts). The server gives data only to the accounts in the ADMINS secret.
import "@material/web/button/filled-tonal-button.js";
import "@material/web/tabs/primary-tab.js";
import "@material/web/tabs/tabs.js";
import { html, nothing, render } from "lit";
import { basics, speeds } from "./basics.ts";
import { loadGraph, loadQuestion } from "./data.ts";
import { figuresIn, trusted } from "./figures.ts";
import { L, title } from "./i18n.ts";
import { learnerOf } from "./learn/model.ts";
import type { Attempt, Learner } from "./learn/types.ts";
import { daysTo, iso } from "./learning.ts";
import { day, markOf, row, top, track } from "./parts.ts";
import { answerList, areaList } from "./progress.ts";
import { account, type Session } from "./store.ts";
import "./admin.css";

interface Person { id: string; name: string; email: string; way: string | null; answers: number; last: number; run: Session | null }
export class Refused extends Error {}
export async function call<T>(path: string, body?: object): Promise<T> {
  const r = await fetch(`./api/admin/${path}`, { cache: "no-store", ...(body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, user: account()?.id }) } : {}) });
  if ([401, 403, 404].includes(r.status) || (r.ok && !body && !r.headers.get("content-type")?.startsWith("application/json"))) throw new Refused();
  if (!r.ok) throw new Error(String(r.status));
  return (r.status === 204 ? undefined : await r.json()) as T;
}
/** All answers of one student, oldest first. */
async function answers(id: string, full = false): Promise<Attempt[]> {
  const all: Attempt[] = [];
  for (let since = 0, more = true; more; ) {
    const x: { attempts: Attempt[]; since: number; more: boolean } = await call(`answers?id=${encodeURIComponent(id)}&since=${since}${full ? "&full" : ""}`);
    all.push(...x.attempts); ({ since, more } = x);
  }
  return all.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
}
/** Answers as they may be shown here: with our own figures only. */
async function shown(xs: Attempt[]): Promise<Attempt[]> {
  const own = new Map<string, Set<string>>(), ids = [...new Set(xs.filter((a) => /<svg|"f":/i.test(JSON.stringify(a.item))).map((a) => a.q))];
  await Promise.all(ids.map(async (q) => { try { own.set(q, figuresIn(await loadQuestion(q))); } catch { /* a question that is gone: shown without its figures */ } }));
  return xs.map((a) => ({ ...a, item: trusted(a.item, own.get(a.q) ?? new Set(), L("(gambar)", "(figure)")) }));
}
/** Worked out once per student, until they answer something new. */
const kept = new Map<string, { last: number; answers: number; learner: Learner }>();

export async function show(root: HTMLElement, arg: string): Promise<void | (() => void)> {
  const [place, ...rest] = arg.split("/"), id = rest.join("/");
  try {
    if (place === "orang" && id) return await person(root, id);
    if (place === "teks") return await (await import("./editor.ts")).show(root, id);
    return await people(root);
  } catch (e) {
    if (!(e instanceof Refused)) throw e;
    render(html`${top({ back: "#/setelan" })}<div class="pg trouble" role="alert"><p class="title-m">${L("Halaman ini hanya untuk pengelola.", "This page is only for the people who run the app.")}</p></div>`, root);
  }
}
/** The two halves of the page. */
export const tabs = (on: 0 | 1) => html`${top({ cls: "w2", back: "#/setelan", title: L("Kelola", "Admin") })}
  <md-tabs class="adm-tabs" aria-label=${L("Kelola", "Admin")} .activeTabIndex=${on} @change=${(e: Event) => { const i = (e.target as unknown as { activeTabIndex: number }).activeTabIndex; if (i >= 0 && i !== on) location.replace(i ? "#/kelola/teks" : "#/kelola"); }}>
    ${[L("Mahasiswa", "Students"), L("Teks", "Texts")].map((l, i) => html`<md-primary-tab ?active=${i === on}>${l}</md-primary-tab>`)}</md-tabs>`;

const when = (t: number) => { const n = -daysTo(iso(new Date(t))); return !t ? L("Belum pernah", "Never") : n <= 0 ? L("Hari ini", "Today") : n === 1 ? L("Kemarin", "Yesterday") : n < 14 ? L(`${n} hari lalu`, `${n} days ago`) : day(t); };
const test = (r: Session | null) => (r?.done ? L("Selesai", "Done") : r?.events.length ? L(`${r.events.length} soal`, `${r.events.length} questions`) : L("Belum", "Not yet"));

async function people(root: HTMLElement) {
  const [g, { people: all }] = await Promise.all([loadGraph(), call<{ people: Person[] }>("people")]);
  let alive = true;
  const failed = new Set<string>(), got = (p: Person) => { const k = kept.get(p.id); return k?.last === p.last && k.answers === p.answers ? k.learner : undefined; };
  const begun = (p: Person) => !!p.run?.events.length || p.answers > 0;
  const draw = () => {
    if (!alive) return;
    const done = all.filter((p) => p.run?.done).length, active = all.filter((p) => p.last > Date.now() - 7 * 864e5).length;
    // what most students should learn next: missing, with everything before it there
    const missing = new Map<string, number>();
    for (const p of all) { const l = begun(p) ? got(p) : undefined; if (l) for (const k of l.start()) if (l.p(k) < 0.5) missing.set(k, (missing.get(k) ?? 0) + 1); }
    const most = [...missing].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || g.byId.get(a[0])!.lv - g.byId.get(b[0])!.lv).slice(0, 6);
    render(html`<div class="adm">${tabs(0)}<div class="pg w1200">
      <dl class="sums">${([[L("Mahasiswa", "Students"), all.length], [L("Selesai tes awal", "Finished the first test"), done], [L("Aktif 7 hari ini", "Active in the last 7 days"), active]] as const).map(([k, n]) => html`<div><dt class="body-m">${k}</dt><dd class="wide">${n}</dd></div>`)}</dl>
      ${all.length ? html`<section><div class="who cols label-l" aria-hidden="true"><span>${L("Nama", "Name")}</span><span>${L("Materi bisa", "Skills")}</span><span>${L("Tes awal", "First test")}</span><span>${L("Jawaban latihan", "Practice answers")}</span><span>${L("Terakhir aktif", "Last active")}</span></div>
        <ul class="group">${all.map((p) => {
          const l = got(p), st = l && g.nodes.map((n) => l.status(n.id)), n = l ? g.nodes.filter((x) => l.known(x.id)).length : 0;
          return html`<li><a class="row who" href="#/kelola/orang/${encodeURIComponent(p.id)}"><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>
            <span class="name"><span class="head">${p.name}</span><span class="sub">${p.email}</span></span>
            <span class="can">${!begun(p) ? "–" : st ? html`<b>${n}</b><i>${L("materi bisa", "skills")}</i>${track(st)}` : failed.has(p.id) ? L("Gagal dimuat", "Didn't load") : "…"}</span>
            <span class="cell"><i>${L("Tes awal", "First test")}</i>${test(p.run)}</span><span class="cell"><i>${L("Jawaban latihan", "Practice answers")}</i>${p.answers}</span><span class="cell"><i>${L("Terakhir aktif", "Last active")}</i>${when(p.last)}</span></a></li>`;
        })}</ul></section>` : html`<p class="body-l muted">${L("Belum ada yang masuk", "Nobody has signed in yet")}</p>`}
      ${most.length ? html`<section><h2 class="sec">${L("Paling banyak perlu dipelajari", "Most often needed next")}</h2><ul class="group">${most.map(([k, n]) => row({ head: title(g.byId.get(k)!), end: L(`${n} orang`, `${n} students`) }))}</ul></section>` : nothing}
    </div></div>`, root);
  };
  draw();
  // the numbers of skills follow one by one: each takes a moment to work out
  void (async () => {
    for (const p of all) {
      if (!alive) return;
      if (got(p) || !begun(p)) continue;
      try { kept.set(p.id, { last: p.last, answers: p.answers, learner: learnerOf(g, { probe: p.run, log: p.answers ? await answers(p.id) : [] }) }); }
      catch (e) { console.warn(e); failed.add(p.id); }
      draw();
      await new Promise((ok) => setTimeout(ok));
    }
  })();
  return () => { alive = false; };
}

type Tab = "now" | "log" | "test";
const PAGE = 20;
/** The first test's answers in the shape of practice answers. */
const tested = (r: Session): Attempt[] => r.events.flatMap((e, i) => (e.item ? [{ id: `tes${i}`, t: r.started + i, q: e.q, v: e.v, item: e.item, skills: e.uses, out: e.out, first: e.out, typed: e.typed, pick: e.choice, help: 0, tries: 1, ms: e.ms, mode: "check", labelled: false } as Attempt] : []));
async function person(root: HTMLElement, id: string) {
  const [g, { people: all }, log] = await Promise.all([loadGraph(), call<{ people: Person[] }>("people"), answers(id, true).then(shown)]), p = all.find((x) => x.id === id);
  if (!p) { render(html`${top({ back: "#/kelola" })}<div class="pg trouble"><p class="title-m">${L("Akun ini sudah tidak ada.", "This account no longer exists.")}</p></div>`, root); return; }
  const learner = learnerOf(g, { probe: p.run, log }), first = p.run ? await shown(tested(p.run)) : [], open = new Set<string>();
  let tab: Tab = "now", upto = PAGE;
  const flip = (k: string) => { open.has(k) ? open.delete(k) : open.add(k); draw(); };
  const TABS: [Tab, string][] = [["now", L("Kemajuan", "Progress")], ["log", L("Latihan", "Practice")], ["test", L("Tes awal", "First test")]];
  const list = (xs: Attempt[]) => html`<div class="pg log">${xs.length ? answerList(g, xs.slice(0, upto), { open, flip }, false) : html`<p class="body-l muted nothing">${L("Belum ada jawaban", "No answers yet")}</p>`}
    ${xs.length > upto ? html`<md-filled-tonal-button class="mid full" @click=${() => { upto += PAGE; draw(); }}>${L("Lebih lama", "Older")}</md-filled-tonal-button>` : nothing}</div>`;
  const mark = (k: string) => row({ start: markOf(learner, k), head: title(g.byId.get(k)!) });
  const now = () => {
    const known = g.nodes.filter((n) => learner.known(n.id)).length, basic = basics(g, learner).map((x) => x.f.state), start = p.run?.events.length || log.length ? learner.start().slice(0, 4) : [], due = learner.due();
    return html`<div class="pg w2"><div class="col">
      <section class="sum"><p><b class="wide">${known}</b><span class="title-l">${L("materi sudah bisa", "skills they can do")}</span></p></section>
      <ul class="group">${row({ head: L("Tes awal", "First test"), end: test(p.run) })}${row({ head: L("Jawaban latihan", "Practice answers"), end: log.length })}${row({ head: L("Terakhir aktif", "Last active"), end: when(p.last) })}
        ${row({ head: L("Keterampilan dasar", "Basic skills"), sub: speeds(basic), end: L(`${basic.filter((x) => x === "fluent").length} dari ${basic.length} lancar`, `${basic.filter((x) => x === "fluent").length} of ${basic.length} fluent`) })}</ul>
      ${start.length ? html`<section><h2 class="sec">${L("Dipelajari berikutnya", "To learn next")}</h2><ul class="group">${start.map(mark)}</ul></section>` : nothing}
      ${due.length ? html`<section><h2 class="sec">${L("Perlu diulang", "Due for review")}<span class="aside">${due.length}</span></h2><ul class="group">${due.slice(0, 4).map(mark)}</ul></section>` : nothing}
    </div><div class="col"><section><h2 class="sec">${L("Per bidang", "By area")}</h2>${areaList(g, learner, { open, flip }, false)}</section></div></div>`;
  };
  const draw = () => render(html`<div class="adm prog">${top({ cls: "w2", back: "#/kelola" })}
    <header class="pg-head"><h1 class="wide">${p.name}</h1><p class="body-m muted">${p.email}</p></header>
    <md-tabs aria-label=${p.name} @change=${(e: Event) => { const t = TABS[(e.target as unknown as { activeTabIndex: number }).activeTabIndex]?.[0]; if (t && t !== tab) { tab = t; upto = PAGE; draw(); } }}>${TABS.map(([k, l]) => html`<md-primary-tab id="tab-${k}" aria-controls="panel" ?active=${tab === k}>${l}</md-primary-tab>`)}</md-tabs>
    <div id="panel" role="tabpanel" aria-labelledby="tab-${tab}">${tab === "now" ? now() : tab === "log" ? list(log.slice().reverse()) : list(first)}</div></div>`, root);
  draw();
}
