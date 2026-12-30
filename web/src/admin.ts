// Production student administration. Every request requires an admin session.
import "@material/web/button/text-button.js";
import "@material/web/dialog/dialog.js";
import type { MdDialog } from "@material/web/dialog/dialog.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/tabs/primary-tab.js";
import "@material/web/tabs/tabs.js";
import { html, nothing, render } from "lit";
import { basics, speeds } from "./basics.ts";
import { isAtomic, loadGraph, loadQuestion, type Graph } from "./data.ts";
import { figuresIn, trusted } from "./figures.ts";
import { L, title } from "./i18n.ts";
import { assessLoad, cognitiveCost } from "./learn/load.ts";
import { learnerOf } from "./learn/model.ts";
import type { Attempt, Learner } from "./learn/types.ts";
import { daysTo, iso } from "./learning.ts";
import { day, markOf, row, top, track } from "./parts.ts";
import { answerList, areaList } from "./progress.ts";
import { account, type Session } from "./store.ts";
import "./admin.css";

interface Person { id: string; name: string; email: string; way: string | null; answers: number; last: number; run: Session | null }
class Refused extends Error {}
async function call<T>(path: string, body?: object): Promise<T> {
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
    if (place === "analitik") return await analytics(root);
    if (place === "kelas") return await classes(root);
    if (place === "basis-data") return await database(root);
    return await people(root);
  } catch (e) {
    if (!(e instanceof Refused)) throw e;
    render(html`${top({ back: "#/setelan" })}<div class="pg trouble" role="alert"><p class="title-m">${L("Halaman ini hanya untuk pengelola.", "This page is only for the people who run the app.")}</p></div>`, root);
  }
}
const sections = [
  ["", L("Mahasiswa", "Students")], ["/analitik", L("Analitik", "Analytics")],
  ["/kelas", L("Kelas", "Classes")], ["/basis-data", L("Basis data", "Database")],
] as const;
const tabs = (on: number) => html`${top({ cls: "w2", back: "#/setelan", title: L("Kelola", "Admin") })}
  <md-tabs class="adm-tabs" aria-label=${L("Kelola", "Admin")} .activeTabIndex=${on} @change=${(e: Event) => {
    const i = (e.target as unknown as { activeTabIndex: number }).activeTabIndex;
    if (sections[i] && i !== on) location.replace("#/kelola" + sections[i][0]);
  }}>${sections.map(([, label], i) => html`<md-primary-tab ?active=${i === on}>${label}</md-primary-tab>`)}</md-tabs>`;

const sums = (items: [string, number | string][]) => html`<dl class="sums">${items.map(([k, n]) => html`<div><dt class="body-m">${k}</dt><dd class="wide">${n}</dd></div>`)}</dl>`;
const group = (heading: string, rows: unknown[], empty = L("Belum ada data", "No data yet")) => html`<section>
  <h2 class="sec">${heading}</h2>${rows.length ? html`<ul class="group">${rows}</ul>` : html`<p class="body-m muted">${empty}</p>`}</section>`;
const skillName = (g: Graph, k: string) => { const s = g.byId.get(k); return s ? title(s) : k; };
const number = (n: number) => n.toLocaleString(L("id-ID", "en-GB"), { maximumFractionDigits: 1 });
const percent = (r: number | null) => r == null ? "–" : `${number(100 * r)}%`;
const count = (n: number) => L(`${number(n)} jawaban`, `${number(n)} answers`);
const personLink = (id: string) => `#/kelola/orang/${encodeURIComponent(id)}`;

const when = (t: number) => { const n = -daysTo(iso(new Date(t))); return !t ? L("Belum pernah", "Never") : n <= 0 ? L("Hari ini", "Today") : n === 1 ? L("Kemarin", "Yesterday") : n < 14 ? L(`${n} hari lalu`, `${n} days ago`) : day(t); };
const test = (r: Session | null) => (r?.done ? L("Selesai", "Done") : r?.events.length ? L(`${r.events.length} soal`, `${r.events.length} questions`) : L("Belum", "Not yet"));

async function people(root: HTMLElement) {
  const [g, { people: all }] = await Promise.all([loadGraph(), call<{ people: Person[] }>("people")]);
  let alive = true;
  const failed = new Set<string>(), got = (p: Person) => { const k = kept.get(p.id); return k?.last === p.last && k.answers === p.answers ? k.learner : undefined; };
  const begun = (p: Person) => !!p.run?.events.length || p.answers > 0;
  const draw = () => {
    if (!alive) return;
    const nodes = g.nodes.filter(n => !isAtomic(n));
    const done = all.filter((p) => p.run?.done).length, active = all.filter((p) => p.last > Date.now() - 7 * 864e5).length;
    // what most students should learn next: missing, with everything before it there
    const missing = new Map<string, number>();
    for (const p of all) { const l = begun(p) ? got(p) : undefined; if (l) for (const k of l.start()) if (l.p(k) < 0.5) missing.set(k, (missing.get(k) ?? 0) + 1); }
    const most = [...missing].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || g.byId.get(a[0])!.lv - g.byId.get(b[0])!.lv).slice(0, 6);
    render(html`<div class="adm">${tabs(0)}<div class="pg w1200">
      ${sums([[L("Mahasiswa", "Students"), all.length], [L("Selesai tes awal", "Finished the first test"), done], [L("Aktif 7 hari ini", "Active in the last 7 days"), active]])}
      ${all.length ? html`<section><div class="who cols label-l" aria-hidden="true"><span>${L("Nama", "Name")}</span><span>${L("Materi bisa", "Skills")}</span><span>${L("Tes awal", "First test")}</span><span>${L("Jawaban latihan", "Practice answers")}</span><span>${L("Terakhir aktif", "Last active")}</span></div>
        <ul class="group">${all.map((p) => {
          const l = got(p), st = l && nodes.map((n) => l.status(n.id)), n = l ? nodes.filter((x) => l.known(x.id)).length : 0;
          return html`<li><a class="row who" href=${personLink(p.id)}><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>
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
  const costs = g.nodes.filter(n => !isAtomic(n)).map(n => ({ n, cost: cognitiveCost(g, learner, n.id) }))
    .filter(x => Number.isFinite(x.cost)).sort((a, b) => b.cost - a.cost).slice(0, 4);
  const overloaded = g.nodes.filter(n => n.les && !learner.known(n.id) && n.req.every(k => n.soft?.includes(k) || learner.known(k)))
    .map(n => ({ n, load: assessLoad(g, learner, n.id) })).filter(x => x.load.overloaded).slice(0, 4);
  const now = () => {
    const known = g.nodes.filter((n) => !isAtomic(n) && learner.known(n.id)).length, basic = basics(g, learner).map((x) => x.f.state), start = p.run?.events.length || log.length ? learner.start().slice(0, 4) : [], due = learner.due();
    return html`<div class="pg w2"><div class="col">
      <section class="sum"><p><b class="wide">${known}</b><span class="title-l">${L("materi sudah bisa", "skills they can do")}</span></p></section>
      <ul class="group">${row({ head: L("Tes awal", "First test"), end: test(p.run) })}${row({ head: L("Jawaban latihan", "Practice answers"), end: log.length })}${row({ head: L("Terakhir aktif", "Last active"), end: when(p.last) })}
        ${row({ head: L("Otomatisasi", "Automaticity"), sub: speeds(basic), end: L(`${basic.filter((x) => x === "fluent").length} dari ${basic.length} lancar`, `${basic.filter((x) => x === "fluent").length} of ${basic.length} fluent`) })}</ul>
      ${start.length ? html`<section><h2 class="sec">${L("Dipelajari berikutnya", "To learn next")}</h2><ul class="group">${start.map(mark)}</ul></section>` : nothing}
      ${costs.length ? html`<section><h2 class="sec">${L("Beban ingatan tertinggi", "Highest memory costs")}</h2><ul class="group">${costs.map(({ n, cost }) => row({ head: title(n), end: cost.toFixed(2) }))}</ul></section>` : nothing}
      ${overloaded.length ? html`<section><h2 class="sec">${L("Materi yang perlu pemanasan", "Lessons over the memory budget")}</h2><ul class="group">${overloaded.map(({ n, load }) => row({ head: title(n), end: `${load.total.toFixed(2)} / ${load.budget}` }))}</ul></section>` : nothing}
      ${due.length ? html`<section><h2 class="sec">${L("Perlu diulang", "Due for review")}<span class="aside">${due.length}</span></h2><ul class="group">${due.slice(0, 4).map(mark)}</ul></section>` : nothing}
    </div><div class="col"><section><h2 class="sec">${L("Per bidang", "By area")}</h2>${areaList(g, learner, { open, flip }, false)}</section></div></div>`;
  };
  const draw = () => render(html`<div class="adm prog">${top({ cls: "w2", back: "#/kelola" })}
    <header class="pg-head"><h1 class="wide">${p.name}</h1><p class="body-m muted">${p.email}</p></header>
    <md-tabs aria-label=${p.name} @change=${(e: Event) => { const t = TABS[(e.target as unknown as { activeTabIndex: number }).activeTabIndex]?.[0]; if (t && t !== tab) { tab = t; upto = PAGE; draw(); } }}>${TABS.map(([k, l]) => html`<md-primary-tab id="tab-${k}" aria-controls="panel" ?active=${tab === k}>${l}</md-primary-tab>`)}</md-tabs>
    <div id="panel" role="tabpanel" aria-labelledby="tab-${tab}">${tab === "now" ? now() : tab === "log" ? list(log.slice().reverse()) : list(first)}</div></div>`, root);
  draw();
}

interface Analytics {
  summary: { students: number; active7d: number; active30d: number; diagnosticDone: number; attempts: number; accuracy: number | null; firstTryAccuracy: number | null };
  daily: { day: string; attempts: number; right: number; firstRight: number }[];
  hardestSkills: { skill: string; attempts: number; firstRight: number; helped: number; flagged: number }[];
  mostHelped: { skill: string; attempts: number; helped: number; avgHelp: number }[];
  flagged: { skill: string; q: string; count: number }[];
}
async function analytics(root: HTMLElement) {
  const [g, { summary: s, daily, hardestSkills, mostHelped, flagged }] = await Promise.all([loadGraph(), call<Analytics>("analytics")]);
  const peak = Math.max(1, ...daily.map(d => d.attempts));
  const date = (d: string) => day(new Date(d), { timeZone: "UTC", day: "numeric", month: "short" });
  let expanded = false;
  const draw = () => render(html`<div class="adm">${tabs(1)}<div class="pg w1200">
    ${sums([[L("Aktif 7 hari", "Active in the last 7 days"), s.active7d], [L("Aktif 30 hari", "Active in the last 30 days"), s.active30d],
      [L("Selesai tes awal", "First test complete"), L(`${s.diagnosticDone} dari ${s.students}`, `${s.diagnosticDone} of ${s.students}`)],
      [L("Jawaban latihan", "Practice answers"), number(s.attempts)], [L("Benar", "Correct"), percent(s.accuracy)],
      [L("Benar sejak awal", "Correct on first try"), percent(s.firstTryAccuracy)]])}
    <section>
      <h2 class="sec">${L("Latihan 14 hari terakhir", "Practice over 14 days")}<span class="aside">${date(daily[0].day)} – ${date(daily.at(-1)!.day)} UTC</span></h2>
      <div class="activity">${daily.map(({ day: d, attempts: n, right, firstRight }) => {
        const label = L(`${date(d)}, ${n} jawaban, ${right} benar, ${firstRight} benar sejak awal`, `${date(d)}, ${n} answers, ${right} correct, ${firstRight} correct on first try`);
        return html`<div role="img" aria-label=${label} title=${label}>
          <div class="bars"><i style="height:${100 * n / peak}%"></i><i style="height:${100 * right / peak}%"></i><i style="height:${100 * firstRight / peak}%"></i></div>
          <span>${Number(d.slice(-2))}</span></div>`;
      })}</div>
      <p class="legend body-m"><span>${L("Semua jawaban", "All answers")}</span><span>${L("Benar", "Correct")}</span><span>${L("Benar sejak awal", "Correct on first try")}</span></p>
      <p class="body-m muted">${L("Jumlah jawaban termasuk latihan tanpa akun.", "Answer counts include practice without an account.")}</p>
      <md-text-button aria-expanded=${String(expanded)} @click=${() => { expanded = !expanded; draw(); }}>
        ${expanded ? L("Sembunyikan rincian", "Hide daily totals") : L("Lihat rincian harian", "Show daily totals")}
      </md-text-button>
      ${expanded ? html`<ul class="group">${daily.map(d => row({
        head: date(d.day), end: count(d.attempts),
        sub: L(`${d.right} benar · ${d.firstRight} benar sejak awal`, `${d.right} correct · ${d.firstRight} correct on first try`),
      }))}</ul>` : nothing}
    </section>
    <div class="reports">
      ${group(L("Paling jarang benar sejak awal", "Lowest first-try accuracy"), hardestSkills.map(x => row({
        head: skillName(g, x.skill), end: percent(x.firstRight / x.attempts),
        sub: L(`${count(x.attempts)} · ${x.helped} dibantu · ${x.flagged} dilaporkan`, `${count(x.attempts)} · ${x.helped} with help · ${x.flagged} flagged`),
      })), L("Belum ada materi dengan tiga jawaban.", "No skill has three answers yet."))}
      <div class="report-column">
        ${group(L("Paling sering dibantu", "Most help used"), mostHelped.map(x => row({
          head: skillName(g, x.skill), sub: L(`Rata-rata tingkat bantuan ${number(x.avgHelp)} dari 6`, `Average help level ${number(x.avgHelp)} of 6`),
          end: L(`${x.helped} dari ${x.attempts}`, `${x.helped} of ${x.attempts}`),
        })))}
        ${group(L("Soal yang dilaporkan", "Flagged questions"), flagged.map(x => row({
          head: skillName(g, x.skill), sub: x.q, end: L(`${x.count} laporan`, `${x.count} reports`),
        })), L("Belum ada laporan", "No reports yet"))}
      </div>
    </div>
  </div></div>`, root);
  draw();
}

interface Classroom {
  code: string; title: string; teacherId: string; teacherName: string; teacherEmail: string;
  members: number; activeSummaries: number; topGaps: { skill: string; n: number }[];
}
async function classes(root: HTMLElement) {
  const [g, data] = await Promise.all([loadGraph(), call<{ classes: Classroom[] }>("classes")]);
  let rooms = data.classes, selected: Classroom | undefined, busy = false, failed = false, alive = true;
  const dialog = () => root.querySelector<MdDialog>("md-dialog")!;
  const ask = (room: Classroom) => { selected = room; failed = false; draw(); void dialog().show(); };
  const remove = async () => {
    if (busy || !selected) return;
    const { code } = selected;
    busy = true; draw();
    try {
      await call("class/delete", { code });
      if (!alive) return;
      rooms = rooms.filter(c => c.code !== code);
      await dialog().close();
    } catch { failed = true; }
    finally { busy = false; if (alive) draw(); }
  };
  const draw = () => render(html`<div class="adm">${tabs(2)}<div class="pg w1200">
    ${sums([[L("Kelas", "Classes"), rooms.length], [L("Pengajar", "Teachers"), new Set(rooms.map(c => c.teacherId)).size],
      [L("Keanggotaan", "Enrollments"), rooms.reduce((n, c) => n + c.members, 0)]])}
    ${rooms.length ? html`<div class="reports">${rooms.map(c => html`<section>
      <h2 class="sec">${c.title}<span class="aside">${c.code}</span></h2>
      <ul class="group">
        ${row({ head: c.teacherName, sub: c.teacherEmail, href: personLink(c.teacherId) })}
        ${row({ head: L(`${c.members} anggota`, `${c.members} members`), sub: L(`${c.activeSummaries} ringkasan minggu ini`, `${c.activeSummaries} summaries this week`) })}
        ${c.topGaps.length ? row({ head: L("Perlu dipelajari minggu ini", "Gaps this week"), sub: c.topGaps.map(x => html`<span class="class-gap">${skillName(g, x.skill)} <b>${x.n}</b></span>`) }) : nothing}
        ${row({ head: L("Hapus kelas", "Delete class"), label: L(`Hapus kelas ${c.title}`, `Delete class ${c.title}`), click: () => ask(c), cls: "remove" })}
      </ul></section>`)}</div>` : html`<p class="body-l muted">${L("Belum ada kelas", "No classes yet")}</p>`}
    <md-dialog @cancel=${(e: Event) => { if (busy) e.preventDefault(); }}>
      <div slot="headline">${L("Hapus kelas?", "Delete class?")}</div>
      <div slot="content"><p>${selected?.title} · ${selected?.code}</p>
        <p>${L("Kelas akan dihapus untuk semua anggota. Riwayat latihan mereka tetap ada.", "This removes the class for all members. Their practice history stays.")}</p>
        ${failed ? html`<p role="alert">${L("Kelas gagal dihapus. Muat ulang dan coba lagi.", "Could not delete the class. Reload and try again.")}</p>` : nothing}</div>
      <div slot="actions"><md-text-button ?disabled=${busy} @click=${() => dialog().close()}>${L("Batal", "Cancel")}</md-text-button>
        <md-text-button class="remove" ?disabled=${busy} @click=${remove}>${busy ? L("Menghapus", "Deleting") : L("Hapus", "Delete")}</md-text-button></div>
    </md-dialog>
  </div></div>`, root);
  draw();
  return () => { alive = false; };
}

interface AccountTotal { account: string; name: string; email: string; attempts: number }
interface Database {
  tables: { name: string; rows: number; bytes: number | null }[];
  dedup: { totalAttempts: number; inlineAttempts: number; versionedAttempts: number; uniqueVersions: number;
    attemptRecordBytes: number; questionVersionBytes: number; estimatedInlineBytes: number; estimatedSavedBytes: number; dedupRatio: number };
  rateLimits: (AccountTotal & { refillAt: number; secondsLeft: number; throttled: boolean })[];
  anonymousNearCap: { owner: string; name: string; attempts: number }[];
  topAccounts: AccountTotal[];
}
function bytes(n: number) {
  const i = n < 1024 ? 0 : n < 1024 ** 2 ? 1 : n < 1024 ** 3 ? 2 : 3;
  return `${number(n / 1024 ** i)} ${["B", "KiB", "MiB", "GiB"][i]}`;
}
async function database(root: HTMLElement) {
  const { tables, dedup: d, rateLimits, anonymousNearCap, topAccounts } = await call<Database>("db");
  const accountRow = (x: AccountTotal, end: string) => row({ head: x.name, sub: x.email, href: personLink(x.account), end });
  render(html`<div class="adm">${tabs(3)}<div class="pg w1200">
    ${sums([[L("Jawaban latihan", "Practice answers"), number(d.totalAttempts)], [L("Versi soal", "Question versions"), number(d.uniqueVersions)],
      [L("Ruang dihemat", "Space saved"), percent(d.dedupRatio)]])}
    <div class="reports"><div class="report-column">
      ${group(L("Penyimpanan jawaban", "Answer storage"), [
        row({ head: L("Soal tersimpan bersama jawaban", "Inline questions"), end: number(d.inlineAttempts) }),
        row({ head: L("Soal memakai versi bersama", "Versioned questions"), end: number(d.versionedAttempts) }),
        row({ head: L("Ukuran saat ini", "Current size"), end: bytes(d.attemptRecordBytes + d.questionVersionBytes) }),
        row({ head: L("Perkiraan tanpa berbagi versi", "Estimated without sharing"), end: bytes(d.estimatedInlineBytes) }),
        row({ head: L("Perkiraan penghematan", "Estimated savings"), end: bytes(d.estimatedSavedBytes) }),
      ])}
      ${group(L("Tabel dan ukuran data", "Tables and payload sizes"), tables.map(t => row({
        head: t.name, sub: L(`${number(t.rows)} baris`, `${number(t.rows)} rows`), end: t.bytes === null ? "–" : bytes(t.bytes),
      })))}
    </div><div class="report-column">
      ${group(L("Kuota unggahan sedang diisi", "Upload allowance refilling"), rateLimits.map(x => accountRow(x,
        L(`${x.throttled ? "Dibatasi · " : ""}${x.secondsLeft} dtk`, `${x.throttled ? "Limited · " : ""}${x.secondsLeft} s`))),
        L("Semua kuota penuh", "All allowances are full"))}
      ${group(L("Tanpa akun, mendekati batas", "Guests near the limit"), anonymousNearCap.map(x => row({
        head: x.name, end: `${number(x.attempts)} / ${number(20000)}`,
      })), L("Belum ada yang mencapai 15.000 jawaban", "No guest has reached 15,000 answers"))}
      ${group(L("Jawaban terbanyak", "Most answers"), topAccounts.map(x => accountRow(x, count(x.attempts))))}
    </div></div>
  </div></div>`, root);
}
