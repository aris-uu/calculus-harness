import { html, nothing, render } from "lit";
import { isChoice, isInput, loadGraph, loadQuestion, type ChoiceVariant, type InputVariant } from "./data.ts";
import { rng, type Outcome } from "./engine.ts";
import { L, title } from "./i18n.ts";
import { argbFromHex, Hct, hexFromArgb, SchemeTonalSpot } from "@material/material-color-utilities";
import { row, top } from "./parts.ts";
import { icon, type IconName } from "./icon.ts";
import { check } from "./math.ts";
import type { MathInput } from "./mathinput.ts";
import type { PlotView } from "./plot.ts";
import { area, bands, OnboardingController, presetFromDemo, type Bucket, type Demo, type Ratings, type SelfRate } from "./proto-engines.ts";
import { applyTheme, isDark } from "./theme.ts";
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
type Page = "survey" | "review" | "intro" | "run" | "map" | "offer" | "day" | "profile";

export async function show(root: HTMLElement) {
  const [g, { mountMathInput }] = await Promise.all([loadGraph(), import("./mathinput.ts")]);
  let page: Page = "survey", open = false, reveal = false;
  let activity: Demo["activity"] | undefined, stage = "", frequency = "";
  let selected: number | undefined, dark = isDark();
  let ratings: Ratings;
  let ctrl: OnboardingController | undefined;
  let variant: ChoiceVariant | InputVariant | undefined;
  let order: number[] = [], started = 0, revision = 0, failed = false;
  let input: MathInput | undefined, plot: PlotView | undefined;
  const host = document.createElement("div"), plotHost = document.createElement("div");

  plotHost.className = "figure plot";

  function clear() {
    selected = undefined;
    revision++;
    input?.destroy();
    plot?.destroy();
    input = plot = variant = undefined;
    host.replaceChildren();
    plotHost.replaceChildren();
    reveal = failed = false;
  }

  function go(next: Page) {
    clear();
    page = next;
    draw();
    window.scrollTo(0, 0);
    root.querySelector<HTMLElement>(".pt-main")?.focus({ preventScroll: true });
  }

  function reset() {
    activity = ctrl = undefined;
    stage = frequency = "";
    open = false;
    go("survey");
  }

  const primary = (label: string, action: () => void, symbol: IconName = "fwd") =>
    html`<md-filled-button class="mid full" @click=${action}>${icon(symbol, "icon")}${label}</md-filled-button>`;
  const back = (action: () => void) => html`<md-icon-button aria-label=${L("Kembali", "Back")} @click=${action}>${icon("back")}</md-icon-button>`;
  const bar = (action?: () => void) => top({ cls: "w1", title: action ? back(action) : undefined });
  const next = L("Lanjut", "Continue");
  const feedback = html`<md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>`;
  const option = (selected: boolean, badge: unknown, label: unknown, select: () => void) =>
    html`<li class=${selected ? "now" : ""}><button type="button" class="row" aria-pressed=${selected} @click=${select}>
      ${feedback}<span class="disc label-l">${badge}</span><span class="txt"><span class="head">${label}</span></span>
      ${selected ? icon("check") : nothing}</button></li>`;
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

  function answer(out: Outcome, tag?: string, passed?: string[]) {
    if (!variant || !ctrl) return;
    ctrl.answer(out, { tag, passed, ms: Math.round(performance.now() - started) });
    void load();
  }

  function submit() {
    if (!variant || !isInput(variant) || !input) return;
    const result = check(variant, input.values());
    if (result.kind === "nudge") input.nudge(result.field, result.code);
    else if (result.kind === "right") answer("right");
    else answer("wrong", result.tag || undefined, result.passed);
  }

  async function load() {
    const c = ctrl!;
    const pick = c.next();
    if (!pick) return go(c.batch === "short" ? "map" : c.batch === "daily" ? "day" : "profile");
    go("run");
    const token = revision;
    try {
      const q = await loadQuestion(pick.q.id);
      if (token !== revision) return;
      const random = rng(c.seed + c.events.length * 7919);
      const v = q.v[Math.floor(random() * q.v.length)];
      if (!isChoice(v) && !isInput(v)) throw new Error();
      const plots = v.g ? await import("./plot.ts") : undefined;
      if (token !== revision) return;
      variant = v;
      order = isChoice(v) ? v.o.map((_, i) => i) : [];
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      draw();
      if (plots && v.g) plot = plots.mountPlot(plotHost, v.g);
      if (isInput(v)) {
        input = mountMathInput(host, v, { onSubmit: submit });
        input.focus(0);
      }
      started = performance.now();
    } catch {
      if (token !== revision) return;
      clear();
      failed = true;
      draw();
    }
  }

  function question(c: OnboardingController) {
    const v = variant, current = c.count + 1;
    return html`<div class="bar">
      ${back(() => go(c.batch === "short" ? "intro" : c.batch === "daily" ? "day" : "offer"))}
      <div class="lin" role="progressbar" aria-label=${L("Kemajuan", "Progress")} aria-valuemin="0"
        aria-valuemax=${c.limit} aria-valuenow=${current} style="--lin:${current / c.limit}"><i></i></div>
      <span class="label-l muted">${current}/${c.limit}</span></div>
      ${failed ? html`<div class="pg">${primary(L("Coba lagi", "Retry"), load, "refresh")}</div>` : !v ? nothing : html`
        <section class="q"><div class="prompt" id="prompt">${text(v.p)}</div>
        ${v.f ? html`<div class="figure">${svg(v.f)}</div>` : nothing}
        ${v.g ? plotHost : nothing}
        ${isChoice(v) ? html`<ul class="group tasks" aria-labelledby="prompt">${order.map((index, i) =>
          option(selected === index, String.fromCharCode(65 + i), rich(v.o[index]), () => { selected = index; draw(); }))}</ul>` : host}
        <div class="acts-row">
          <md-text-button class="mid" @click=${() => answer("skip")}>${L("Belum tahu", "Not sure")}</md-text-button>
          ${isChoice(v) ? html`<md-filled-button class="mid" ?disabled=${selected === undefined}
            @click=${() => { if (selected !== undefined) answer(selected === 0 ? "right" : "wrong", v.t?.[selected] || undefined); }}>
            ${L("Jawab", "Answer")}</md-filled-button>` : nothing}
        </div></section>`}`;
  }

  const symbols = { strong: "check", strengthen: "refresh", ready: "play", later: "lock" } as const;
  const statusDisc = (key: Bucket) => html`<span class="disc pt-${key}" role="img" aria-label=${labels[key]}>${icon(symbols[key])}</span>`;

  function results(c: OnboardingController) {
    const map = c.roughMap();
    const { passed, gaps } = c.evidence();
    const lesson = c.dayOne(), start = area(lesson);
    const learn = primary(L("Mulai belajar", "Start learning"), () => go("day"), "play");
    const complete = c.batch === "full" && c.isDone;
    const hero = html`<section class="target pt-lesson">${icon("book")}
      <p class="title-m">${page === "day" ? names[start] : L("Mulai dari", "Start with")}</p>
      <h2 class="headline-s wide">${text(title(lesson))}</h2></section>`;
    if (page === "day") return html`${bar(() => go(complete ? "profile" : "offer"))}
      <div class="pg"><h1 class="wide">${L("Belajar hari ini", "Today’s lesson")}</h1>${hero}
      ${!complete ? html`<ul class="group tasks">${row({
        click: () => { if (c.batch !== "daily" || c.isDone) c.startDailyBatch(); void load(); },
        start: html`<span class="disc">${icon("bolt")}</span>`,
        head: L("Cek harian · 3 soal", "Daily check · 3 questions"), end: icon("right"),
      })}</ul>` : nothing}</div>`;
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
        <md-text-button class="mid full pt-dim" @click=${() => go("day")}>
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
            return row({ start: statusDisc(status), head: text(title(t)),
              sub: first && status !== "strong" ? text(title(g.byId.get(first)!)) : undefined, end: labels[status] });
          })}</ul></section>` : nothing;
      })}</div><div class="dock">${learn}</div>`;
    }
    return html`${bar()}<div class="pg"><h1 class="wide">${L("Peta awalmu", "Your first map")}</h1>
      ${(Object.keys(map) as Bucket[]).map(key => map[key].length ? html`
        <section><h2 class="sec">${labels[key]}</h2><ul class="group">
        ${map[key].map(id => row({ start: statusDisc(key), head: names[id], cls: key === "later" ? "muted" : "" }))}
        </ul></section>` : nothing)}
      </div><div class="dock">${primary(next, () => go("offer"))}</div>`;
  }

  // The keyboard mounts on document.body, so preview the palette there too.
  function previewTheme() {
    dark = !dark;
    const scheme = new SchemeTonalSpot(Hct.fromInt(argbFromHex("#2f6a4f")), dark, 0);
    const style = document.documentElement.style;
    for (const name of Array.from(style)) {
      if (!name.startsWith("--md-sys-color-")) continue;
      const role = name.slice("--md-sys-color-".length).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      const color = scheme[role as keyof typeof scheme];
      if (typeof color === "number") style.setProperty(name, hexFromArgb(color));
    }
    style.setProperty("--second", hexFromArgb(Hct.from(45, 80, dark ? 80 : 45).toInt()));
    style.colorScheme = dark ? "dark" : "light";
    draw();
  }

  function drawer() {
    const v = variant, stats = ctrl?.snapshot(), log = ctrl?.diagnostics();
    async function copyLog(event: Event) {
      const button = event.currentTarget as HTMLElement;
      try {
        if (!navigator.clipboard) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(JSON.stringify(log, null, 2));
        button.textContent = L("Tersalin", "Copied");
      } catch {
        button.textContent = L("Gagal menyalin", "Copy failed");
      }
      setTimeout(() => button.textContent = L("Salin log", "Copy log"), 1600);
    }
    function trap() {
      if (!v) return;
      const bad = isInput(v) ? v.bad?.[0] : undefined;
      const tag = isChoice(v) ? v.t?.slice(1).find(Boolean) : bad?.[1];
      answer("wrong", tag || ctrl?.next()?.uses[0], bad?.[3]);
    }
    return html`<aside class="pt-drawer">
      <strong>${L("Simulasi", "Simulation")}</strong>
      <div class="pt-sim">
        <md-filled-tonal-button ?disabled=${!v} @click=${() => answer("right")}>${L("✓ Benar", "✓ Right")}</md-filled-tonal-button>
        <md-filled-tonal-button ?disabled=${!v} @click=${trap}>${L("~ Jebakan", "~ Trap")}</md-filled-tonal-button>
        <md-filled-tonal-button ?disabled=${!v} @click=${() => answer("wrong")}>${L("✗ Salah", "✗ Wrong")}</md-filled-tonal-button>
        <md-filled-tonal-button ?disabled=${!v} @click=${() => answer("skip")}>${L("? Belum tahu", "? Skip")}</md-filled-tonal-button>
      </div>
      ${v ? html`<md-text-button @click=${() => { reveal = !reveal; draw(); }}>${L("Lihat kunci", "Show key")}</md-text-button>
        ${reveal ? isChoice(v) ? rich(v.o[0]) : v.a.join(", ") : nothing}` : nothing}
      <strong>${L("Intip model", "Model")}</strong>
      <code>${JSON.stringify(stats, null, 1)}</code>
      ${log ? html`<code>${["band bucket p right/miss/tag", ...bands.map(b => {
        const s = log.bands[b];
        return `${b} ${s.bucket} ${s.meanP.toFixed(2)} ${s.directRight}/${s.directMiss}/${s.tagMiss}`;
      })].join("\n")}</code>
      <md-text-button @click=${copyLog} .textContent=${L("Salin log", "Copy log")}></md-text-button>
      <code>${log.trace.map(e => JSON.stringify(e)).join("\n")}</code>` : nothing}
      <div class="pt-row"><md-text-button @click=${reset}>${L("Ulang", "Reset")}</md-text-button>
        <md-text-button @click=${previewTheme}>${dark ? L("Terang", "Light") : L("Gelap", "Dark")}</md-text-button>
        <md-text-button href="#/">${L("Keluar", "Exit")}</md-text-button></div>
    </aside>`;
  }

  function screen() {
    switch (page) {
      case "survey": return survey();
      case "review": return review();
      case "intro": return html`${bar(() => go("review"))}
        <div class="pg first"><header><h1 class="wide">${L("Cek singkat", "Quick check")}</h1>
          <p class="body-l muted">${L("Coba jawab sekitar 7 soal.", "Try about 7 questions.")}</p></header>
        ${primary(L("Mulai", "Start"), () => { ctrl = new OnboardingController(g, ratings); void load(); }, "play")}</div>`;
      case "run": return question(ctrl!);
      default: return results(ctrl!);
    }
  }

  function draw() {
    render(html`<div class="pt-shell">
      <div class="pt-main pt-${page} ${page === "run" ? "probe" : ""}" tabindex="-1">${screen()}</div>
      <md-icon-button class="pt-dev" aria-label=${L("Pengaturan", "Settings")} aria-expanded=${open}
        @click=${() => { open = !open; draw(); }}>${icon(open ? "close" : "settings")}</md-icon-button>
      ${open ? drawer() : nothing}
    </div>`, root);
  }

  draw();
  return () => { clear(); applyTheme(); };
}
