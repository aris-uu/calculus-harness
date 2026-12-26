// Beranda: signing in, the first question, and then the plan of the day.
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/outlined-button.js";
import "@material/web/button/text-button.js";
import "@material/web/textfield/outlined-text-field.js";
import type { MdOutlinedTextField } from "@material/web/textfield/outlined-text-field.js";
import { html, nothing, render } from "lit";
import { given, key } from "./answers.ts";
import { loadGraph, type Graph } from "./data.ts";
import { L, title } from "./i18n.ts";
import { googleLogo, icon, microsoftLogo, type IconName } from "./icon.ts";
import type { Learner, Task, Why } from "./learn/types.ts";
import { able, current, DAY, daysTo, goalName, iso, learn, midnight, monday, paperSkills, target, thenNow } from "./learning.ts";
import { cookieShape, day, go, left, mark, mins, ofTotal, row, skillRow, strip, top } from "./parts.ts";
import { load, login, names, providers, signIn, user } from "./store.ts";
import { svg, text } from "./tex.ts";
import "./home.css";

/** Why coming back from Google or Microsoft failed, if it did. Read once, then taken out of the address. */
let failed = (() => {
  const q = new URLSearchParams(location.search);
  if (!q.has("gagal") && !q.has("error")) return "";
  history.replaceState(history.state, "", location.pathname + location.hash);
  const e = q.get("error") ?? "";
  return e === "access_denied" ? "" : e === "account_not_linked" ? L("Email ini sudah dipakai dengan cara masuk yang lain.", "This email is already used with another way of signing in.") : L("Gagal masuk. Coba lagi.", "Couldn't sign in. Try again.");
})();
const AFTER = "calc-trainer.after"; // the address someone opened before signing in elsewhere

export async function show(root: HTMLElement): Promise<(() => void) | void> {
  if (!user()) return signin(root);
  const after = sessionStorage.getItem(AFTER);
  sessionStorage.removeItem(AFTER);
  if (after && after !== location.hash) { location.replace(after); return; }
  const g = await loadGraph();
  if (!learn.profile().seen && !learn.attempts().length && !load()?.done) return first(root, g);
  return dashboard(root, g);
}

// ---- signing in ----

/** A curve and its tangent; the tangent slides along once. */
const F = (x: number) => 118 - 62 * Math.sin(x / 47) - x * 0.12, D = (x: number) => (-62 / 47) * Math.cos(x / 47) - 0.12;
const CURVE = "M" + Array.from({ length: 91 }, (_, i) => `${i * 4} ${F(i * 4).toFixed(1)}`).join("L");
const at = (x: number) => `translate(${x}px, ${F(x)}px) rotate(${Math.atan(D(x))}rad)`;

function signin(root: HTMLElement) {
  dispatchEvent(new CustomEvent("frame", { detail: "none" }));
  const ways = providers();
  const enter = async (name: string) => { await login(name); if (user()) dispatchEvent(new HashChangeEvent("hashchange")); };
  const by = async (way: string) => {
    failed = ""; draw(true);
    if (location.hash.length > 2) sessionStorage.setItem(AFTER, location.hash);
    try { await signIn(way); } catch { failed = navigator.onLine ? L("Gagal masuk. Coba lagi.", "Couldn't sign in. Try again.") : L("Tidak ada koneksi. Coba lagi.", "No connection. Try again."); draw(); }
  };
  const draw = (busy = false) => render(html`<div class="hello">
    <div class="scene"><svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path class="curve" d=${CURVE}/><g class="tan" style="transform:${at(262)}"><path d="M-64 0H64"/><circle r="7"/></g></svg>
      <h1 class="wide">Kalkulus</h1></div>
    ${ways.length ? html`<div class="ways">
      ${ways.includes("microsoft") ? html`<md-outlined-button class="mid" ?disabled=${busy} @click=${() => by("microsoft")}>${microsoftLogo}${L("Masuk dengan akun ITB", "Sign in with ITB")}</md-outlined-button>` : nothing}
      ${ways.includes("google") ? html`<md-outlined-button class="mid" ?disabled=${busy} @click=${() => by("google")}>${googleLogo}${L("Masuk dengan Google", "Sign in with Google")}</md-outlined-button>` : nothing}
      ${failed ? html`<p class="failed" role="alert">${failed}</p>` : nothing}</div>`
    : html`<form class="ways" @submit=${(e: Event) => { e.preventDefault(); enter(root.querySelector<MdOutlinedTextField>("md-outlined-text-field")!.value); }}>
      <md-outlined-text-field label=${L("Nama", "Name")} required no-asterisk autocomplete="off" autocapitalize="words" enterkeyhint="go"
        @keydown=${(e: KeyboardEvent) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); root.querySelector("form")!.requestSubmit(); } }}></md-outlined-text-field>
      <md-filled-button class="mid" type="submit">${L("Masuk", "Sign in")}</md-filled-button>
      ${names().length ? html`<div class="known">${names().map((n) => html`<md-filled-tonal-button type="button" @click=${() => enter(n)}>${icon("person", "icon")}<span>${n}</span></md-filled-tonal-button>`)}</div>` : nothing}</form>`}
  </div>`, root);
  draw();
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    root.querySelector(".tan")!.animate(Array.from({ length: 40 }, (_, i) => ({ transform: at(40 + (222 * i) / 39) })), { duration: 2600, easing: "cubic-bezier(.3, 0, .1, 1)" });
}

export const avatar = () => { const n = user() ?? "?"; return html`<a class="avatar" href="#/setelan" aria-label=${`${L("Setelan", "Settings")}, ${n}`} title=${L("Setelan", "Settings")}><md-ripple></md-ripple><md-focus-ring></md-focus-ring><span aria-hidden="true">${[...n][0].toLocaleUpperCase()}</span></a>`; };

// ---- the first question ----

function first(root: HTMLElement, g: Graph) {
  dispatchEvent(new CustomEvent("frame", { detail: "none" }));
  const n = load()?.events.length ?? 0, last = g.quizzes.find((q) => q.kind === "kuis");
  render(html`${top({ cls: "w2", end: avatar() })}<div class="pg first">
    <h1 class="wide">${L("Mau mulai dari mana?", "Where do you want to start?")}</h1>
    <div class="ways-in">
      <a class="probe-in" href="#/cek"><md-ripple></md-ripple><md-focus-ring></md-focus-ring>
        <span class="tag label-l">${L("Disarankan", "Recommended")}</span>
        <span class="wide">${n ? L("Lanjutkan tes awal", "Continue the first test") : L("Tes awal", "First test")}</span>
        <span class="meta body-l">${n ? L(`${n} soal terjawab`, `${n} answered`) : L("12–20 soal · 15 mnt", "12–20 questions · 15 min")}</span>
        <span class="go">${icon("fwd")}</span></a>
      <ul class="group">
        ${g.quizzes.length || g.gates.length ? row({ href: "#/kuis/atur", start: icon("event"), head: L("Ada kuis", "I have a quiz"), end: icon("right") }) : nothing}
        ${last ? row({ href: `#/kuis/${last.id}/perbaiki`, start: icon("fix"), head: L("Perbaiki kuis terakhir", "Fix my last quiz"), end: icon("right") }) : nothing}
        ${row({ href: "#/topik", start: icon("play"), head: L("Langsung latihan", "Just practise"), end: icon("right") })}
      </ul></div></div>`, root);
}

// ---- the plan ----

const KIND: Record<Task["kind"], IconName> = { lesson: "book", repair: "repair", review: "refresh", mix: "shuffle", fix: "fix" };
const name = (g: Graph, id: string) => { const n = g.byId.get(id) ?? g.topic.get(id); return n ? title(n) : ""; };
export function why(g: Graph, w: Why | undefined, goal?: string) {
  switch (w?.t) {
    case "blocked": return L(`Untuk ${lower(name(g, w.skill))}`, `For ${lower(name(g, w.skill))}`);
    case "due": return L("Waktunya diulang", "Due again");
    case "next": return w.topic ? name(g, w.topic) : L("Materi berikutnya", "Next up");
    case "goal": return goal ? L(`Untuk ${goal}`, `For ${goal}`) : L("Untuk kuismu", "For your quiz");
    case "foundation": return L("Dasar", "Foundation");
    case "mix": return L("Tanpa judul materi, seperti kuis", "Unlabelled, like a quiz");
    case "gap": return L("Beberapa kali meleset", "Missed a few times");
  }
}
/** Inside a sentence; words like "f(x)", "UTS" or "Rolle" stay as they are. */
const lower = (s: string) => (/^[A-Z][a-z]+( |$)/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const label = (g: Graph, t: Task) => {
  const [a, ...rest] = t.skills.map((s) => name(g, s));
  if (t.kind === "mix") return L("Soal campuran", "Mixed problems");
  if (t.kind === "fix") return L("Perbaiki soal kuis", "Fix quiz problems");
  return html`${a}${rest.length ? html` <span class="more">+${rest.length}</span>` : nothing}`;
};
const SEEN = "calc-trainer.home"; // what was on the dashboard last time, so that only what is new moves
interface Seen { day: string; done: string[]; ready: Record<string, number> }

async function dashboard(root: HTMLElement, g: Graph) {
  const plan = await learn.today(g);
  let learner = await learn.learner(g), alive = true;
  const old: Seen = (() => { try { return JSON.parse(sessionStorage.getItem(SEEN)!) ?? null; } catch { return null; } })() ?? { day: "", done: [], ready: {} };
  const fresh = (t: Task) => t.done && old.day === plan.date && !old.done.includes(t.id);

  const hero = () => {
    const t = target(g), top_ = t ? undefined : g.topic.get(plan.tasks.find((x) => x.kind === "lesson")?.topic ?? "") ?? current(g, learner, learn.profile().hide);
    if (!t && !top_) return nothing;
    const ids = t ? paperSkills(g, t.paper ?? t) : top_!.skills, ready = ids.filter((i) => able(learner.state(i))).length;
    const k = t ? t.href : top_!.id, days = t?.date ? daysTo(t.date) : undefined, pop = k in old.ready ? Math.max(0, ready - old.ready[k]) : 0;
    old.ready[k] = ready;
    const over = days !== undefined && days < 0, soon = days !== undefined && days >= 0 && days <= 2;
    return html`<section class="target ${soon ? "soon" : ""}">
      <a href=${t ? t.href : `#/topik/${top_!.id}`}><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>
        <span class="title-m what">${t ? t.title : L(`Minggu ${top_!.week}`, `Week ${top_!.week}`)}</span>
        <span class="wide when">${t ? (t.date ? left(t.date) : L("Tanpa tanggal", "No date yet")) : title(top_!)}</span>
        ${over ? nothing : html`${strip(learner, ids, 18, pop)}${ready ? html`<span class="title-m">${t ? L("Siap", "Ready for") : L("Bisa", "Can do")} ${ofTotal(ready, ids.length)}</span>` : nothing}`}
      </a>
      ${over && t?.paper ? html`<div class="acts"><md-filled-tonal-button class="mid" href="${t.href}/perbaiki">${icon("fix", "icon")}${L("Perbaiki yang meleset", "Fix what went wrong")}</md-filled-tonal-button></div>`
      : soon ? html`<div class="acts times" role="group" aria-labelledby="time"><span id="time" class="title-m">${L("Punya waktu berapa?", "How long have you got?")}</span>${[20, 40, 90].map((m) => html`<md-filled-tonal-button @click=${() => go({ t: "cram", id: t!.paper?.id ?? t!.topics.join(","), minutes: m })}>${mins(m)}</md-filled-tonal-button>`)}</div>`
      : t ? nothing : html`<md-text-button class="set" href="#/kuis/atur">${icon("event", "icon")}${L("Ada kuis?", "Quiz coming up?")}</md-text-button>`}
    </section>`;
  };

  const today = () => {
    const s = learn.session(), tasks = (learn.day() ?? plan).tasks, all = tasks.length > 0 && tasks.every((t) => t.done), some = tasks.some((t) => t.done);
    const open = s && !s.ended && s.now ? s : null, own = open && open.goal.t !== "today" && open.goal.t !== "task", rest = tasks.filter((t) => !t.done).reduce((n, t) => n + t.minutes, 0), t = target(g);
    const next = tasks.find((x) => !x.done), more = () => go(t?.paper ? { t: "paper", id: t.paper.id } : { t: "topic", id: t?.topics.find((x) => learner.topic(x).can < learner.topic(x).total) ?? current(g, learner, learn.profile().hide).id });
    const list = html`<ul class="group tasks">
      ${own ? row({ cls: "now", href: "#/latihan", start: html`<span class="disc">${icon("play")}</span>`, head: goalName(g, open.goal), sub: L("Belum selesai", "Unfinished") }) : nothing}
      ${tasks.map((x) => row({
        cls: `${x.done ? "done" : ""} ${fresh(x) ? "fresh" : ""} ${!own && x === next && open ? "now" : ""}`,
        ...(x.done ? { href: g.byId.has(x.skills[0]) ? `#/materi/${x.skills[0]}` : "#/topik" } : { click: () => go({ t: "task", id: x.id }) }),
        start: x.done ? html`<span class="disc">${mark("held")}</span>` : html`<span class="disc">${icon(KIND[x.kind])}</span>`,
        head: label(g, x), sub: x.done ? undefined : why(g, x.why, t?.title), end: x.done ? undefined : mins(x.minutes),
      }))}</ul>`;
    if (all && !own) return html`<section class="today over"><div class="finish"><span class="shape">${cookieShape}${icon("check")}</span><h1 class="wide">${L("Selesai untuk hari ini", "Done for today")}</h1></div>${list}
      <md-filled-tonal-button class="mid full" @click=${more}>${L("Lanjut lagi", "Keep going")}</md-filled-tonal-button></section>`;
    return html`<section class="today"><h1 class="sec">${L("Hari ini", "Today")}${rest ? html`<span class="aside">${mins(rest)}</span>` : nothing}</h1>${list}
      <md-filled-button class="big full" @click=${() => (open ? (location.hash = "#/latihan") : tasks.length ? go({ t: "today" }) : more())}>${icon("play", "icon")}${open || some ? L("Lanjutkan", "Continue") : L("Mulai", "Start")}</md-filled-button></section>`;
  };

  const week = () => {
    const from = monday(), now = midnight().getTime(), on = new Set(learn.attempts().filter((a) => a.t >= from.getTime()).map((a) => midnight(a.t).getTime())), n = learner.sessionsThisWeek(), want = learn.profile().week ?? 3;
    return html`<section><h2 class="sec">${L("Minggu ini", "This week")}<span class="aside">${n && n < want ? L(`${n} dari ${want} sesi`, `${n} of ${want} sessions`) : n ? L(`${n} sesi`, `${n} sessions`) : L(`Target ${want} sesi`, `Aim for ${want} sessions`)}</span></h2>
      <ol class="days">${Array.from({ length: 7 }, (_, i) => { const d = midnight(from.getTime() + i * DAY + DAY / 2), did = on.has(d.getTime()); return html`<li class="${did ? "did" : ""} ${d.getTime() === now ? "is" : ""}"><span class="vh">${day(d, { weekday: "long" })}${did ? `, ${L("latihan", "practised")}` : ""}</span><span aria-hidden="true">${day(d, { weekday: "short" })}</span>${did ? mark("held") : html`<i></i>`}</li>`; })}</ol></section>`;
  };
  const probe = () => { const p = load(); return p?.done ? nothing : html`<ul class="group">${row({ href: "#/cek", start: icon("flag"), head: p?.events.length ? L("Lanjutkan tes awal", "Continue the first test") : L("Tes awal", "First test"), sub: p?.events.length ? L(`${p.events.length} soal terjawab`, `${p.events.length} answered`) : L("12–20 soal · 15 mnt", "12–20 questions · 15 min"), end: icon("right") })}</ul>`; };
  const mastered = () => { const f = learner.fixed(); return f.length ? html`<section><h2 class="sec">${L("Baru dikuasai", "Newly mastered")}</h2><ul class="group">${f.slice(0, 4).map((i) => skillRow(g, learner, i))}</ul></section>` : nothing; };
  const past = () => {
    const [x] = thenNow(learner);
    return x ? html`<section><h2 class="sec">${L("Dulu dan sekarang", "Then and now")}</h2>${before(...x)}</section>` : nothing;
  };

  const draw = () => {
    if (!alive) return;
    render(html`${top({ cls: "w2", title: html`<span class="word">Kalkulus</span>`, end: html`${navigator.onLine ? nothing : html`<span class="off label-l">${icon("offline")}Offline</span>`}${avatar()}` })}
      <div class="pg w2 home"><div class="col">${hero()}${today()}</div><div class="col side">${probe()}${week()}${mastered()}${past()}</div></div>`, root);
  };
  draw();
  const keep = () => sessionStorage.setItem(SEEN, JSON.stringify({ day: plan.date, done: (learn.day() ?? plan).tasks.filter((t) => t.done).map((t) => t.id), ready: old.ready }));
  keep();
  const stop = learn.changed(async () => { learner = await learn.learner(g); draw(); keep(); });
  /** A new day, a new plan. */
  const wake = () => { if (!document.hidden && plan.date !== iso(new Date())) dispatchEvent(new HashChangeEvent("hashchange")); };
  document.addEventListener("visibilitychange", wake);
  addEventListener("online", draw); addEventListener("offline", draw);
  return () => { alive = false; stop(); document.removeEventListener("visibilitychange", wake); removeEventListener("online", draw); removeEventListener("offline", draw); };
}

/** The same problem, once missed and later solved. */
export const before = (a: Parameters<typeof given>[0], b: Parameters<typeof given>[0]) => html`<a class="before" href="#/materi/${a.skills[0]}"><md-ripple></md-ripple><md-focus-ring></md-focus-ring>
  <div class="ask body-l">${text(a.item.p)}${a.item.f ? svg(a.item.f) : nothing}</div>
  <div class="was"><span class="label-l">${icon("remove")}${day(a.t)}</span><div class="ans">${given(a)}</div></div>
  <div class="is"><span class="label-l">${icon("check")}${day(b.t)}</span><div class="ans">${key(a.item)}</div></div></a>`;
