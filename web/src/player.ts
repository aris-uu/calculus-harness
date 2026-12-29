// Runs a Session: one page per activity, a detour as a page laid over the problem it came from, and the end. Routes: latihan (the current session), soal/<qid>/<v> (one shared problem).
import { html, nothing, render } from "lit";
import { draft0, practised, progress } from "./coach.ts";
import { isFact, isTrick, loadGraph, loadQuestion, type Graph } from "./data.ts";
import { icon } from "./icon.ts";
import { L, title } from "./i18n.ts";
import { drillable } from "./learn/drill.ts";
import * as log from "./learn/log.ts";
import { learner } from "./learn/model.ts";
import { advance, back, detour, startSession, today } from "./learn/plan.ts";
import type { Activity, Goal, Session, Task } from "./learn/types.ts";
import { dock, fit, focusMain, move, nameOf, onEnter, ring, slide, type Ctx, type Moved, type View } from "./playerui.ts";
import { goBack, secs, swap } from "./parts.ts";
import { text } from "./tex.ts";
import { nextFact, nextTrick } from "./tricks.ts";
import "@material/web/progress/circular-progress.js";

const SHARED = "calc-trainer.soal";
/** Out of the session, to the screen it was started from. With a card open, "back" would only close the card. */
const go = (h: string) => { if (history.state?.pv) swap(h); else goBack(h); };
type Way = "first" | "next" | "over" | "back";

export async function show(root: HTMLElement, arg: string) {
  const el = document.createElement("div"); el.className = "play"; root.append(el);
  const shared = location.hash.replace(/^#\/?/, "").startsWith("soal/") ? arg.split("/") : null;
  let alive = true, view: View | undefined, s: Session, turn = 0;
  const wait = setTimeout(() => { if (alive) render(html`<div class="pv-wait"><md-circular-progress indeterminate aria-label=${L("Memuat", "Loading")}></md-circular-progress></div>`, el); }, 300);
  const end = () => { alive = false; clearTimeout(wait); removeEventListener("popstate", popped); view?.destroy(); document.querySelectorAll(".pv-sheet, .pv-choose, .pv-ask, .pv-snack").forEach((x) => x.remove()); document.documentElement.classList.remove("pv-side"); };

  let g: Graph;
  /** A shared problem has a small session of its own, so that opening a link never touches the day's practice. */
  const keep = (x: Session) => { s = x; if (shared) { try { localStorage.setItem(SHARED, JSON.stringify(x)); } catch { /* full or private: goes on in memory */ } } else log.setSession(x); };
  const trouble = (retry: () => void) => { clearTimeout(wait); view?.destroy(); view = undefined; const p = document.createElement("div"); p.className = "pv"; el.replaceChildren(p);
    render(html`<header class="pv-bar"><md-icon-button aria-label=${L("Tutup", "Close")} title=${L("Tutup", "Close")} @click=${() => go("#/")}>${icon("close")}</md-icon-button></header><div class="pv-body empty"><p class="title-l">${L("Soal gagal dimuat. Periksa koneksimu.", "The problem didn't load. Check your connection.")}</p></div>${dock({ label: L("Coba lagi", "Try again"), run: retry })}`, p); };
  /** The planner only names the paper; its problems are laid out here. */
  const paper = async () => {
    const p = s.goal.t === "mock" && !s.mock ? g.quizzes.find((y) => y.id === (s.goal as { id: string }).id) : undefined;
    if (p) keep({ ...s, minutes: p.min, mock: (await import("./mock.ts")).paperItems(g, p, log.attempts().filter((y) => y.mode === "mock" && y.ctx === p.id).length) });
  };
  const begin = async (goal: Goal, way: Way = "next") => {
    try { keep(await startSession(g, goal)); await paper(); } catch (e) { console.warn(e); if (alive) trouble(() => void begin(goal, way)); return; }
    if (alive) await open(way);
  };

  // ---- a detour is a card: X, a pull down, a tap on what is under it and the browser's back button all close it ----
  let here = location.hash;
  const closeCard = () => { if (!alive || !s.open.length) return; keep(back(g, s)); void open("back"); };
  /** One entry in the browser's history per open card. */
  const entries = () => { here = location.hash; const n = history.state?.pv ?? 0, d = s.ended ? 0 : s.open.length; if (d > n) history.pushState({ ...history.state, pv: d }, ""); else if (d < n) history.go(d - n); };
  const popped = () => { if (alive && s && location.hash === here && (history.state?.pv ?? 0) < s.open.length) closeCard(); };
  addEventListener("popstate", popped);

  // ---- pages ----
  const parent = async (a: Activity) => { if (a.t === "warmed") return ""; if (a.t !== "problem") return nameOf(g, a.skill); const q = await loadQuestion(a.q); return q.v[a.v % q.v.length].p; };
  async function open(way: Way, returned?: string) {
    const mine = ++turn, page = document.createElement("div"), strips = await Promise.all(s.open.map((o) => parent(o.a))).catch(() => s.open.map(() => ""));
    if (!alive || mine !== turn) return;
    page.className = "pv";
    const old = view, was = el.querySelector<HTMLElement>(":scope > .pv:last-of-type");
    // the new page is laid out at once but only seen when it is complete
    page.style.opacity = "0"; // not hidden: a hidden field cannot take the focus
    const c: Ctx = {
      g, get s() { return s; }, returned,
      progress: () => progress(s),
      save: (draft) => { if (alive && mine === turn) keep({ ...s, draft }); },
      finish: async (a) => {
        const one = a.skills.length === 1 && a.mode !== "guided", before = one ? await learner(g) : null, was = before?.mastery(a.skills[0]).wins ?? 0, st = before?.state(a.skills[0]);
        log.record(a);
        const [next, after] = await Promise.all([shared && !s.open.length ? fresh(s) : advance(g, s, a), one ? learner(g) : null]);
        keep(next);
        if (!after || a.out !== "right") return [];
        const k = a.skills[0], x = after.mastery(k), now = after.state(k), can = (y?: string) => y === "can" || y === "held", r: Moved = { skill: k, before: was, wins: x.wins, need: x.need, mastered: can(now) && !can(st) && st !== "refresh" };
        return r.wins > r.before || r.mastered ? [r] : [];
      },
      pass: async (ms) => { keep(await advance(g, { ...s, draft: { ...(s.draft ?? draft0()), ms } })); },
      next: () => { if (alive) void open(s.open.length < depth ? "back" : "next", s.open.length < depth ? left : undefined); },
      detour: async (skill, d) => {
        const n = s.open.length, x = await detour(g, s, skill, d);
        keep(x); if (x.open.length <= n) return false;
        await open("over"); return true;
      },
      test: (skill) => void begin({ t: "test", id: skill }),
      leave: () => go("#/"),
      ...(s.open.length ? { back: closeCard } : {}),
    };
    if (s.open.length) slide(page, closeCard);
    const depth = s.open.length, left = s.open.at(-1)?.skill;
    const pages = async (): Promise<View> => {
      if (s.mock) return (await import("./mock.ts")).mountMock(page, s, g, { save: keep, leave: c.leave, again: (lost) => void begin({ t: "fix", paper: (s.goal as { id: string }).id, lost }) });
      const a = s.now;
      if (s.ended || !a) return finale(page);
      if (a.t === "warmed") return (await import("./warm.ts")).mountWarmed(page, a, c);
      if (a.t === "problem" && a.mode === "warm") return (await import("./warm.ts")).mountWarm(page, a, s.draft, c);
      if (a.t === "problem") return (await import("./problem.ts")).mountProblem(page, a, s.draft, c);
      const m = await import("./lesson.ts");
      return a.t === "learn" ? m.mountLearn(page, a, s.draft, c) : m.mountGuided(page, a, s.draft, c);
    };
    // the field must be in the document before it can take the focus
    if (!old) el.replaceChildren(page); else { el.append(page); was?.setAttribute("inert", ""); }
    clearTimeout(wait);
    const stack = el.querySelector(".strips") ?? el.insertAdjacentElement("afterbegin", document.createElement("div"))!;
    stack.className = "strips";
    old?.destroy();
    try { const v = await pages(); if (!alive || mine !== turn) { v.destroy(); return; } view = v; }
    catch (e) { console.error(e); if (alive && mine === turn) trouble(() => void open("first")); return; }
    // how deep: the problems waiting underneath, the nearest one with its statement
    render(html`${strips.map((p, i) => (i === strips.length - 1 ? html`<button class="strip" aria-label=${L("Kembali ke soal", "Back to the problem")} title=${L("Kembali ke soal", "Back to the problem")} @click=${closeCard}><md-ripple></md-ripple><span>${text(p)}</span></button>` : html`<i class="under"></i>`))}`, stack as HTMLElement);
    el.style.setProperty("--strips", `${strips.length ? 48 + (strips.length - 1) * 10 : 0}px`);
    el.dataset.depth = String(strips.length);
    page.style.opacity = ""; fit(page); entries();
    const gone = () => { was?.remove(); };
    if (way === "over") { page.style.zIndex = "2"; await move(page, [{ translate: "0 100%" }, { translate: "0 0" }], 450); gone(); }
    else if (way === "back" && was) { was.style.zIndex = "2"; await Promise.all([move(was, [{}, { translate: "0 100%" }], 320, "cubic-bezier(.3, 0, .8, .15)"), move(page, [{ scale: ".97", opacity: .6 }, { scale: "1", opacity: 1 }], 400)]); gone(); }
    else if (way === "next" && was) { was.style.visibility = "hidden"; await move(page, [{ translate: "32px 0", opacity: 0 }, { translate: "0 0", opacity: 1 }], 350); gone(); }
    page.getAnimations().forEach((a) => a.cancel()); // a finished animation would keep the page a layer of its own
  }

  // ---- the end of a session ----
  async function finale(page: HTMLElement): Promise<View> {
    const m = await learner(g), all = practised(s, g), can = all.filter((k) => ["can", "held"].includes(m.state(k))), rest = all.filter((k) => !can.includes(k));
    const day = await today(g).catch(() => null), next: Task | undefined = s.goal.t === "test" || s.goal.t === "today" || s.goal.t === "task" ? day?.tasks.find((t) => !t.done) : undefined;
    const on = () => void begin({ t: "today" });
    const row = (k: string) => { const x = m.mastery(k), full = can.includes(k); return html`<li>${ring(full ? x.need : Math.min(x.wins, x.need - 1), x.need)}<span class="body-l">${nameOf(g, k)}</span>${full ? nothing : html`<span class="body-m muted">${L(`${x.wins} dari ${x.need}`, `${x.wins} of ${x.need}`)}</span>`}</li>`; };
    // a skill for automaticity goes right now, but is not quick yet: on to the drill
    const own = s.goal.t === "skill" || s.goal.t === "test" ? g.byId.get(s.goal.id) : undefined;
    if (own && drillable(own) && can.includes(own.id)) {
      const trick = isTrick(own), fact = isFact(own) && !own.auto?.group;
      const after = trick ? nextTrick(g, m, own.id) : fact ? nextFact(g, m, own.id) : undefined, aim = secs(own.auto!.s * 1000), drill = () => swap(`#/latih/${own.id}`);
      const times = m.attempts(own.id).filter((x) => x.ctx === s.id && x.mode !== "guided" && x.first === "right").map((x) => x.think ?? x.ms).sort((x, y) => x - y), took = times[times.length >> 1];
      render(html`<header class="pv-bar"><md-icon-button aria-label=${L("Tutup", "Close")} title=${L("Tutup", "Close")} @click=${() => go("#/")}>${icon("close")}</md-icon-button></header>
        <div class="pv-body end" tabindex="-1"><section><h1 class="headline-m">${trick ? L("Kamu sudah bisa triknya", "You know the trick") : fact ? L("Kamu sudah hafal ini", "You know this fact") : L("Kamu sudah bisa", "You can do this")}</h1><ul class="skills">${row(own.id)}</ul>
          <p class="body-l">${took ? L(`Kamu butuh sekitar ${secs(took)} per soal. Targetnya ${aim}.`, `You took about ${secs(took)} each. The target is ${aim}.`) : L(`Targetnya ${aim} per soal.`, `The target is ${aim} each.`)}</p></section></div>
        ${dock({ label: L("Latihan cepat · 1 menit", "Speed drill · 1 min"), run: drill }, after ? { label: trick ? L("Trik berikutnya", "Next trick") : L("Fakta berikutnya", "Next fact"), run: () => swap(`#/materi/${after.id}`) } : { label: L("Selesai", "Done"), run: () => go("#/") })}`, page);
      focusMain(page);
      return { destroy: onEnter(drill) };
    }
    const kinds: Partial<Record<Task["kind"], string>> = { mix: L("Soal campuran", "Mixed problems"), fix: L("Perbaiki soal kuis", "Fix quiz problems") };
    render(html`<header class="pv-bar"><md-icon-button aria-label=${L("Tutup", "Close")} title=${L("Tutup", "Close")} @click=${() => go("#/")}>${icon("close")}</md-icon-button></header>
      <div class="pv-body end">
        ${can.length ? html`<section><h1 class="headline-m">${s.goal.t === "review" ? L("Masih bisa", "You still can") : L("Sekarang kamu bisa", "You can now do")}</h1><ul class="skills">${can.map(row)}</ul></section>` : html`<h1 class="headline-m">${L("Selesai", "Done")}</h1>`}
        ${rest.length ? html`<section><h2 class="title-s muted">${s.goal.t === "review" ? L("Perlu dipelajari lagi", "To learn again") : L("Masih dipelajari, lanjut di hari lain", "Still learning, more on another day")}</h2><ul class="skills">${rest.map(row)}</ul></section>` : nothing}
        ${next ? html`<section><h2 class="title-s muted">${L("Berikutnya", "Next")}</h2><button class="nextup" @click=${on}><md-ripple></md-ripple><span class="title-m">${kinds[next.kind] || next.skills.slice(0, 3).map((k) => nameOf(g, k)).join(", ") || (next.topic && g.topic.get(next.topic) ? title(g.topic.get(next.topic)!) : "")}</span><span class="body-m">${next.minutes} ${L("menit", "min")}</span></button></section>` : nothing}
      </div>
      ${next ? dock({ label: L("Lanjut", "Continue"), run: on }, { label: L("Nanti saja", "Later"), run: () => go("#/") }) : dock({ label: L("Selesai", "Done"), run: () => go("#/") })}`, page);
    focusMain(page);
    const off = onEnter(() => (next ? on() : go("#/")));
    return { destroy: off };
  }

  // ---- a shared problem ----
  const problem = (q: string, v: number): Extract<Activity, { t: "problem" }> => { const id = q.split(".")[0], x = g.exam.get(id), m = g.combos.find((y) => y.id === id); return { t: "problem", q, v, skills: x?.uses ?? m?.uses ?? [id], mode: "shared", labelled: false }; };
  const single = (q: string, v: number): Session => ({ id: `soal-${Date.now().toString(36)}`, goal: { t: "skill", id: q.split(".")[0] }, minutes: 5, started: Date.now(), ms: 0, done: [], now: problem(q, v), open: [] });
  const fresh = async (x: Session): Promise<Session> => { const a = x.now as ReturnType<typeof problem>, n = (await loadQuestion(a.q)).v.length; history.replaceState(null, "", `#/soal/${a.q}/${(a.v + 1) % n}`); return { ...x, now: { ...a, v: (a.v + 1) % n }, done: [...x.done, { a }], draft: undefined }; };

  const start = async () => {
    try {
      g = await loadGraph(); await log.start();
      if (shared) {
        const [q, n] = [shared[0], Number(shared[1]) || 0]; await loadQuestion(q).then((x) => { if (!x) throw new Error(`no question ${q}`); });
        let old: Session | null = null; try { old = JSON.parse(localStorage.getItem(SHARED) ?? "null"); } catch { /* unreadable: starts anew */ }
        const at = old?.open[0]?.a ?? old?.now;
        s = old && at?.t === "problem" && at.q === q && at.v === n ? old : single(q, n); keep(s);
      } else {
        const x = log.session();
        if (!x) return void (await begin({ t: "today" }, "first"));
        s = x;
        await paper();
      }
      if (alive) await open("first");
    } catch (e) { console.error(e); if (alive) trouble(() => void start()); }
  };
  void start();
  return end;
}
