// Production onboarding workflow: short background survey -> editable 6-band first estimate ->
// 7-question adaptive check -> Peta awalmu -> optional 12-question full skill profile -> dashboard.
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/ripple/ripple.js";
import { html, nothing, render } from "lit";
import { isChoice, isInput, loadGraph, loadQuestion, type ChoiceVariant, type InputVariant } from "./data.ts";
import { rng, type Outcome } from "./engine.ts";
import { L, title } from "./i18n.ts";
import { icon, type IconName } from "./icon.ts";
import { check } from "./math.ts";
import type { MathInput } from "./mathinput.ts";
import { goBack, row, top } from "./parts.ts";
import type { PlotView } from "./plot.ts";
import { area, bands, defaultRatings, OnboardingController, presetFromDemo, type Bucket, type Demo, type Ratings, type SelfRate } from "./proto-engines.ts";
import { load as loadSession, save as saveSession, user, type Session } from "./store.ts";
import { rich, svg, tex, text } from "./tex.ts";
import "./home.css";
import "./probe.css";
import "./proto.css";

const names = {
  frac: L("Pecahan dan Operasi", "Fractions and Operations"),
  alg: L("Aljabar dan Persamaan", "Algebra and Equations"),
  fn: L("Fungsi dan Grafik", "Functions and Graphs"),
  trig: L("Geometri dan Trig", "Geometry and Trig"),
  diff: L("Limit dan Turunan", "Limits and Derivatives"),
  int: L("Integral", "Integrals"),
};
const formulas = {
  frac: "\\frac{5}{6}-\\frac{1}{4}", alg: "x^2-5x+6=0", fn: "f(x)=2x-1",
  trig: "\\cos(\\frac{2\\pi}{3})", diff: "\\lim_{x\\to 2}\\frac{x^2-4}{x-2}", int: "\\int_0^2 3x^2\\,dx",
};
const labels = {
  strong: L("Sudah kuat", "Strong"), strengthen: L("Perlu diperkuat", "Needs practice"),
  ready: L("Siap dipelajari", "Ready to learn"), later: L("Menyusul", "Later"),
};
const rates = { can: L("Bisa", "Can do"), unsure: L("Ragu", "Unsure"), new: L("Asing", "New") };
const activities = {
  school: L("Masih sekolah", "In school"), college: L("Sedang kuliah", "At university"),
  graduate: L("Sudah lulus / bekerja", "Graduated / working"),
};
const high = L("SMA / SMK", "High school / vocational school");
const stages = {
  school: { smp: L("SMP", "Middle school"), sma: high, prep: L("Persiapan masuk kuliah", "Preparing for university") },
  college: { calculus: L("Sedang ambil Kalkulus", "Taking calculus"), forgot: L("Pernah ambil, lupa sebagian", "Took it but forgot some"), other: L("Jurusan non-eksakta", "Non-STEM major") },
  graduate: { sma: high, degree: L("D3 / S1", "Diploma / bachelor’s"), post: L("S2 atau lebih", "Master’s or higher") },
};
const questions = {
  school: L("Jenjang saat ini", "Current level"), college: L("Kondisi matematika", "Math background"),
  graduate: L("Pendidikan terakhir", "Highest education"),
};
const frequencies = { often: L("Rutin", "Often"), rare: L("Jarang", "Rarely"), long: L("Lama sekali", "It’s been years") };

const RATINGS_KEY = "calc-trainer.onboard.ratings.v1";
const readRatings = (s: Session | null): Ratings | null => {
  if (!s) return null;
  try {
    const raw = JSON.parse(localStorage.getItem(RATINGS_KEY) ?? "null");
    if (raw && raw.started === s.started && raw.seed === s.seed && raw.ratings) return raw.ratings as Ratings;
  } catch { /* ignore */ }
  return null;
};
const writeRatings = (s: Session, ratings: Ratings) => {
  try { localStorage.setItem(RATINGS_KEY, JSON.stringify({ started: s.started, seed: s.seed, ratings })); } catch { /* ignore */ }
};

/** Milliseconds since mount, pausing in background tabs, plus longest thinking pause. */
function stopwatch() {
  let from = document.hidden ? 0 : performance.now(), sum = 0;
  const flip = () => { if (document.hidden) { if (from) sum += performance.now() - from; from = 0; } else from ||= performance.now(); };
  document.addEventListener("visibilitychange", flip);
  const now = () => sum + (from ? performance.now() - from : 0);
  let last = 0, most = 0;
  const touch = () => { const t = now(); most = Math.max(most, t - last); last = t; };
  return { touch, stop() { touch(); document.removeEventListener("visibilitychange", flip); return { ms: Math.max(1, Math.round(now())), think: Math.round(most) }; } };
}

const avatar = () => {
  const n = user() ?? "?";
  return html`<a class="avatar" href="#/setelan" aria-label=${`${L("Setelan", "Settings")}, ${n}`} title=${L("Setelan", "Settings")}><md-ripple></md-ripple><md-focus-ring></md-focus-ring><span aria-hidden="true">${[...n][0].toLocaleUpperCase()}</span></a>`;
};

type Page = "survey" | "review" | "intro" | "run" | "map" | "offer" | "profile";

/** arg: "" for initial onboarding, "lengkap" for 12-question full profile, "harian" for 3-question daily check, "cepat"/"lagi" delegate to probe.ts. */
export async function show(root: HTMLElement, arg = "") {
  if (arg === "cepat" || arg === "lagi") {
    const probe = await import("./probe.ts");
    return probe.show(root, arg);
  }
  const existing = loadSession();
  const mode = arg === "lengkap" ? "full" : arg === "harian" ? "daily" : "initial";
  if (mode === "initial" && existing?.done) { location.replace("#/hasil"); return; }
  if (mode !== "initial" && !existing?.events.length) { location.replace("#/cek"); return; }

  dispatchEvent(new CustomEvent("frame", { detail: "none" }));
  const [g, { mountMathInput }] = await Promise.all([loadGraph(), import("./mathinput.ts")]);
  let alive = true;
  let ses: Session | null = existing ? structuredClone(existing) : null;
  let ratings: Ratings = readRatings(ses) ?? defaultRatings();
  let ctrl: OnboardingController | undefined;
  let page: Page = "survey";
  let activity: Demo["activity"] | undefined, stage = "", frequency = "";
  let selected: number | undefined, variant: ChoiceVariant | InputVariant | undefined, variantIndex = 0;
  let order: number[] = [], revision = 0, failed = false, busy = false;
  let input: MathInput | undefined, plot: PlotView | undefined;
  let stopWatch: ReturnType<typeof stopwatch> | undefined;
  let keyOff = () => {};
  const host = document.createElement("div"), plotHost = document.createElement("div");
  plotHost.className = "figure plot";

  const enterApp = () => {
    if (!location.hash || location.hash === "#" || location.hash === "#/") dispatchEvent(new HashChangeEvent("hashchange"));
    else location.replace("#/");
  };

  function clear() {
    selected = undefined;
    busy = false;
    revision++;
    keyOff(); keyOff = () => {};
    stopWatch?.stop(); stopWatch = undefined;
    input?.destroy();
    plot?.destroy();
    input = plot = variant = undefined;
    host.replaceChildren();
    plotHost.replaceChildren();
    failed = false;
  }

  function go(next: Page) {
    clear();
    page = next;
    draw();
    window.scrollTo(0, 0);
    root.querySelector<HTMLElement>(".pt-main")?.focus({ preventScroll: true });
  }

  const primary = (label: string, action: () => void, symbol: IconName = "fwd") =>
    html`<md-filled-button class="mid full" @click=${action}>${icon(symbol, "icon")}${label}</md-filled-button>`;
  const back = (action: () => void) => html`<md-icon-button aria-label=${L("Kembali", "Back")} @click=${action}>${icon("back")}</md-icon-button>`;
  const bar = (action?: () => void) => top({ cls: "w1", title: action ? back(action) : undefined, end: avatar() });
  const next = L("Lanjut", "Continue");
  const feedback = html`<md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>`;
  const option = (isSelected: boolean, badge: unknown, label: unknown, select: () => void) =>
    html`<li class=${isSelected ? "now" : ""}><button type="button" class="row" aria-pressed=${isSelected} @click=${select}>
      ${feedback}<span class="disc label-l">${badge}</span><span class="txt"><span class="head">${label}</span></span>
      ${isSelected ? icon("check") : nothing}</button></li>`;
  const options = (values: Record<string, string>, value: string, symbols: IconName[], change: (v: string) => void) =>
    html`<ul class="group tasks">${Object.entries(values).map(([key, label], i) =>
      option(value === key, icon(symbols[i]), label, () => { change(key); draw(); }))}</ul>`;

  function survey() {
    if (!activity) return html`${bar()}<div class="pg">
      <h1 class="wide">${L("Aktivitas saat ini", "What are you doing now?")}</h1>
      ${options(activities, "", ["book", "paper", "person"], key => {
        activity = key as Demo["activity"];
        stage = frequency = "";
      })}</div>`;
    return html`${bar(() => { activity = undefined; go("survey"); })}
      <div class="pg"><h1 class="wide">${questions[activity]}</h1>
      ${options(stages[activity], stage, activity === "college" ? ["calculate", "history", "category"] : ["book", "paper", "flag"], key => stage = key)}
      ${activity === "graduate" ? html`<section><h2 class="sec">${L("Seberapa sering kamu berhitung sekarang?", "How often do you use math now?")}</h2>
        ${options(frequencies, frequency, ["event", "timer", "history"], key => frequency = key)}</section>` : nothing}
      ${stage && (activity !== "graduate" || frequency) ? primary(next, () => {
        ratings = presetFromDemo({ activity, stage, frequency } as Demo);
        go("review");
      }) : nothing}</div>`;
  }

  function review() {
    return html`${bar(() => go("survey"))}<div class="pg">
      <header><h1 class="wide">${L("Perkiraan awal", "First estimate")}</h1>
        <p class="body-l muted">${L("Ubah kalau ada yang berbeda.", "Adjust anything that looks different.")}</p></header>
      <div class="pt-grid">${bands.map(id => html`<section class="pt-card">
        <h2 class="title-s">${names[id]}</h2><div class="pt-formula">${tex(formulas[id])}</div>
        <div class="join" role="group" aria-label=${names[id]}>
          ${(Object.keys(rates) as SelfRate[]).map(rate => html`<button type="button" class="label-l" aria-pressed=${ratings[id] === rate}
            @click=${() => { ratings[id] = rate; draw(); }}>${feedback}${rates[rate]}</button>`)}
        </div></section>`)}</div></div>
      <div class="dock">${primary(next, () => go("intro"))}</div>`;
  }

  function startShort() {
    if (!ses || ses.done) {
      ses = { seed: (Math.random() * 2 ** 31) | 0, started: Date.now(), calc: 1, events: [], done: false };
    } else {
      ses.calc = 1;
    }
    writeRatings(ses, ratings);
    ctrl = new OnboardingController(g, ratings, ses.seed, ses.events);
    void load();
  }

  function answer(out: Outcome, extra: { tag?: string; passed?: string[]; typed?: string[]; choice?: number } = {}) {
    if (!variant || !ctrl || !ses || busy) return;
    busy = true;
    const took = stopWatch?.stop() ?? { ms: 1, think: 0 };
    stopWatch = undefined;
    ctrl.answer(out, { tag: extra.tag, passed: extra.passed, ms: took.ms });
    const ev = ctrl.events.at(-1)!;
    ses.events.push({
      ...ev, v: variantIndex, item: variant, ms: took.ms, think: took.think,
      ...(extra.typed ? { typed: extra.typed } : {}),
      ...(extra.choice !== undefined ? { choice: extra.choice } : {}),
    });
    if (ctrl.isDone) ses.done = true;
    saveSession(ses);
    void load();
  }

  function submit() {
    if (!variant || !isInput(variant) || !input || busy) return;
    const typed = input.values();
    const result = check(variant, typed);
    if (result.kind === "nudge") input.nudge(result.field, result.code);
    else if (result.kind === "right") answer("right", { typed });
    else answer("wrong", { typed, tag: result.tag || undefined, passed: result.passed });
  }

  async function load() {
    if (!alive || !ctrl) return;
    const c = ctrl;
    const pick = c.next();
    if (!pick) {
      if (ses && !ses.done) { ses.done = true; saveSession(ses); }
      if (c.batch === "short") return go("map");
      if (c.batch === "full") return go("profile");
      return enterApp();
    }
    go("run");
    const token = revision;
    try {
      const q = await loadQuestion(pick.q.id);
      if (!alive || token !== revision) return;
      const random = rng(c.seed + c.events.length * 7919);
      variantIndex = Math.floor(random() * q.v.length);
      const v = q.v[variantIndex];
      if (!isChoice(v) && !isInput(v)) throw new Error();
      const plots = v.g ? await import("./plot.ts") : undefined;
      if (!alive || token !== revision) return;
      variant = v;
      order = isChoice(v) ? v.o.map((_, i) => i) : [];
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      stopWatch = stopwatch();
      draw();
      if (plots && v.g) plot = plots.mountPlot(plotHost, v.g);
      if (isInput(v)) {
        input = mountMathInput(host, v, { onSubmit: submit, onChange: () => stopWatch?.touch() });
        input.focus(0);
      } else {
        const onKey = (e: KeyboardEvent) => {
          if (!alive || busy || e.defaultPrevented || e.isComposing || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
          if (/^[1-9]$/.test(e.key) && +e.key <= order.length) {
            selected = order[+e.key - 1]; stopWatch?.touch(); draw();
          } else if (e.key === "Enter" && selected !== undefined && !(e.target as HTMLElement).closest?.("md-text-button, md-icon-button, md-filled-button")) {
            e.preventDefault();
            answer(selected === 0 ? "right" : "wrong", { choice: selected, tag: v.t?.[selected] || undefined });
          }
        };
        addEventListener("keydown", onKey);
        keyOff = () => removeEventListener("keydown", onKey);
      }
    } catch {
      if (!alive || token !== revision) return;
      clear();
      failed = true;
      draw();
    }
  }

  function question(c: OnboardingController) {
    const v = variant, current = c.count + 1;
    const leaveRun = () => {
      if (c.batch === "short") go("intro");
      else if (mode === "initial") go("offer");
      else goBack("#/");
    };
    return html`<div class="bar">
      ${back(leaveRun)}
      <div class="lin" role="progressbar" aria-label=${L("Kemajuan", "Progress")} aria-valuemin="0"
        aria-valuemax=${c.limit} aria-valuenow=${current} style="--lin:${current / c.limit}"><i></i></div>
      <span class="label-l muted">${current}/${c.limit}</span></div>
      ${failed ? html`<div class="pg">${primary(L("Coba lagi", "Retry"), load, "refresh")}</div>` : !v ? nothing : html`
        <section class="q"><div class="prompt" id="prompt">${text(v.p)}</div>
        ${v.f ? html`<div class="figure">${svg(v.f)}</div>` : nothing}
        ${v.g ? plotHost : nothing}
        ${isChoice(v) ? html`<ul class="group tasks" aria-labelledby="prompt">${order.map((index, i) =>
          option(selected === index, String.fromCharCode(65 + i), rich(v.o[index]), () => { selected = index; stopWatch?.touch(); draw(); }))}</ul>` : host}
        <div class="acts-row">
          <md-text-button class="mid" @click=${() => answer("skip")}>${L("Belum tahu", "Not sure")}</md-text-button>
          ${isChoice(v) ? html`<md-filled-button class="mid" ?disabled=${selected === undefined}
            @click=${() => { if (selected !== undefined) answer(selected === 0 ? "right" : "wrong", { choice: selected, tag: v.t?.[selected] || undefined }); }}>
            ${L("Jawab", "Answer")}</md-filled-button>` : nothing}
        </div></section>`}`;
  }

  const symbols = { strong: "check", strengthen: "refresh", ready: "play", later: "lock" } as const;
  const statusDisc = (key: Bucket) => html`<span class="disc pt-${key}" role="img" aria-label=${labels[key]}>${icon(symbols[key])}</span>`;

  function results(c: OnboardingController) {
    const map = c.roughMap();
    const { passed, gaps } = c.evidence();
    const lesson = c.dayOne();
    const hero = html`<section class="target pt-lesson">${icon("book")}
      <p class="title-m">${L("Mulai dari", "Start with")}</p>
      <h2 class="headline-s wide">${text(title(lesson))}</h2></section>`;
    if (page === "offer") return html`${bar(() => go("map"))}
      <div class="pg"><h1 class="wide">${L("Mau hasil diagnostik yang lebih akurat?", "Want a more accurate diagnostic?")}</h1>
      <div class="pt-offer">
        <div class="pt-offer-card pt-offer-hero">
          <span class="disc pt-strong">${icon("focus")}</span>
          <p class="title-m">${L("Ketahui persis bagian mana yang perlu dipelajari", "See the exact parts you need to learn")}</p>
        </div>
        <div class="pt-offer-stats">
          <div class="pt-offer-card">
            <span class="disc pt-ready">${icon("list")}</span>
            <p class="title-m">${L("12 soal", "12 questions")}</p>
          </div>
          <div class="pt-offer-card">
            <span class="disc pt-ready">${icon("timer")}</span>
            <p class="title-m">${L("5–8 menit", "5–8 minutes")}</p>
          </div>
        </div>
      </div>
      <div class="pt-actions">
        ${primary(L("Ya, lengkapi profil keterampilan", "Yes, complete skill profile"), () => { if (c.batch !== "full" || c.isDone) c.startFullProfile(); void load(); }, "play")}
        <md-text-button class="mid full pt-dim" @click=${enterApp}>
          ${L("Tidak, langsung mulai belajar", "No, start learning now")}</md-text-button>
      </div></div>`;
    if (page === "profile") {
      const proved = c.engine.proved();
      return html`${bar()}<div class="pg">
      <h1 class="wide">${L("Profil keterampilan", "Skill profile")}</h1>${hero}
      ${bands.map(id => {
        const topics = g.gates.filter(t => t.skills.length && area(g.byId.get(t.skills[0])!) === id);
        return topics.length ? html`<section><h2 class="sec">${names[id]}</h2><ul class="group">
          ${topics.map(t => {
            const gap = t.skills.find(k => gaps.has(k) && !proved.has(k));
            const status = gap ? "strengthen"
              : t.skills.some(k => passed.has(k) || proved.has(k)) ? "strong"
              : map.strong.includes(id) || map.ready.includes(id) ? "ready" : "later";
            const first = gap ?? t.skills.find(k => !passed.has(k) && !proved.has(k) && g.byId.get(k)?.les);
            return row({ href: `#/topik/${t.id}`, start: statusDisc(status), head: text(title(t)),
              sub: first && status !== "strong" ? text(title(g.byId.get(first)!)) : undefined, end: labels[status] });
          })}</ul></section>` : nothing;
      })}</div><div class="dock">${primary(L("Mulai belajar", "Start learning"), enterApp, "play")}</div>`;
    }
    return html`${bar()}<div class="pg"><h1 class="wide">${L("Peta awalmu", "Your first map")}</h1>
      ${(Object.keys(map) as Bucket[]).map(key => map[key].length ? html`
        <section><h2 class="sec">${labels[key]}</h2><ul class="group">
        ${map[key].map(id => row({ start: statusDisc(key), head: names[id], cls: key === "later" ? "muted" : "" }))}
        </ul></section>` : nothing)}
      </div><div class="dock">${primary(next, () => go("offer"))}</div>`;
  }

  function intro() {
    const done = ses && !ses.done ? ses.events.length : 0, left = Math.max(1, 7 - done);
    return html`${bar(done ? undefined : () => go("review"))}
      <div class="pg first"><header><h1 class="wide">${done ? L("Lanjutkan cek singkat", "Continue quick check") : L("Cek singkat", "Quick check")}</h1>
        <p class="body-l muted">${done ? L(`Tersisa ${left} soal lagi.`, `${left} questions left.`) : L("Coba jawab sekitar 7 soal.", "Try about 7 questions.")}</p></header>
      <div class="pt-actions">
        ${primary(done ? L("Lanjutkan", "Continue") : L("Mulai", "Start"), startShort, "play")}
        ${done ? html`<md-text-button class="mid full pt-dim" @click=${() => { saveSession(null); ses = null; activity = undefined; stage = frequency = ""; go("survey"); }}>${L("Mulai ulang dari awal", "Start over")}</md-text-button>` : nothing}
      </div></div>`;
  }

  function screen() {
    switch (page) {
      case "survey": return survey();
      case "review": return review();
      case "intro": return intro();
      case "run": return question(ctrl!);
      default: return results(ctrl!);
    }
  }

  function draw() {
    if (!alive) return;
    render(html`<div class="pt-shell">
      <div class="pt-main pt-${page} ${page === "run" ? "probe" : ""}" tabindex="-1">${screen()}</div>
    </div>`, root);
  }

  // Launch directly into full/daily extension or resume an in-progress short check.
  if (mode === "full" || mode === "daily") {
    ses!.calc = 1;
    ctrl = new OnboardingController(g, ratings, ses!.seed, ses!.events);
    if (mode === "full") ctrl.startFullProfile();
    else ctrl.startDailyBatch();
    void load();
  } else if (ses && !ses.done && ses.events.length >= 7) {
    ses.calc = 1;
    ses.done = true;
    saveSession(ses);
    ctrl = new OnboardingController(g, ratings, ses.seed, ses.events);
    page = "map";
    draw();
  } else if (ses && !ses.done && ses.events.length > 0) {
    page = "intro";
    draw();
  } else {
    draw();
  }

  return () => { alive = false; clear(); };
}
