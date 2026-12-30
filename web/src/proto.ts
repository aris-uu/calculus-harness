// #/proto — Sandboxed interactive workbench with 3 distinct diagnostic workflows & UIs.
// Never saves to store.ts, learn, localStorage probe keys, or /api/results.
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/outlined-button.js";
import "@material/web/button/text-button.js";
import "@material/web/progress/circular-progress.js";
import "@material/web/ripple/ripple.js";
import { html, nothing, render } from "lit";
import { isChoice, loadGraph, loadQuestion, type ChoiceVariant, type Graph, type Variant } from "./data.ts";
import { rng, type Outcome, type Pick } from "./engine.ts";
import { L, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import { check, type InputVariant } from "./math.ts";
import type { MathInput, mountMathInput as Mount } from "./mathinput.ts";
import type { PlotView } from "./plot.ts";
import {
  CALIB_BANDS,
  CalibController,
  CompassController,
  RUNGS,
  SCOPES,
  XRayController,
  snapshot,
  type BandId,
  type ProtoId,
  type ScopeId,
  type SelfRate,
} from "./proto-engines.ts";
import { isDark, toggleTheme } from "./theme.ts";
import { rich, svg, tex, text } from "./tex.ts";
import "./proto.css";

function shuffleOptions(v: ChoiceVariant, seed: number) {
  const r = rng(seed);
  const idx = v.o.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}

export async function show(root: HTMLElement) {
  let alive = true;
  render(html`<div class="pt-wait"><md-circular-progress indeterminate aria-label=${L("Memuat prototipe", "Loading prototypes")}></md-circular-progress></div>`, root);
  const [g, { mountMathInput }] = await Promise.all([loadGraph(), import("./mathinput.ts")]);
  if (!alive) return;

  let plots: typeof import("./plot.ts") | undefined;
  let active: ProtoId = "compass";
  let simOpen = false;
  let inspectorOpen = false;
  let showAnsKey = false;
  let seed = 42;

  // Per-workflow in-memory state
  let compassPhase: "entry" | "run" | "done" = "entry";
  let compass: CompassController | null = null;
  let compassScope: ScopeId = "precalc";

  let xrayPhase: "entry" | "run" | "done" = "entry";
  let xray: XRayController | null = null;
  let xrayRung = 2;

  let calibPhase: "entry" | "run" | "done" = "entry";
  let calib: CalibController | null = null;
  const calibRatings: Record<BandId, SelfRate> = {
    frac: "can",
    alg: "can",
    fn: "unsure",
    trig: "unsure",
    diff: "new",
    int: "new",
  };

  // Current rendered question state
  let curPick: Pick | null = null;
  let curVariant: Variant | null = null;
  let curOrder: number[] = [];
  let curPickedIdx = -1;
  let curStartedAt = 0;
  let curMount: MathInput | undefined;
  let curPlot: PlotView | undefined;
  let curNudge = "";
  let busy = false;
  const miHost = document.createElement("div");
  miHost.className = "pt-mi-host";
  const plotHost = document.createElement("div");
  plotHost.className = "pt-plot-host";

  const clearInput = () => {
    curMount?.destroy(); curMount = undefined;
    curPlot?.destroy(); curPlot = undefined;
    miHost.replaceChildren();
    plotHost.replaceChildren();
    document.documentElement.style.removeProperty("--mi-height");
  };

  const controller = () => active === "compass" ? compass : active === "xray" ? xray : calib;
  const phase = () => active === "compass" ? compassPhase : active === "xray" ? xrayPhase : calibPhase;
  const setPhase = (p: "entry" | "run" | "done") => {
    if (active === "compass") compassPhase = p;
    else if (active === "xray") xrayPhase = p;
    else calibPhase = p;
  };

  const resetActive = () => {
    clearInput();
    curPick = null; curVariant = null; curPickedIdx = -1; curNudge = ""; busy = false;
    seed = (seed + 17) | 0;
    if (active === "compass") { compass = null; compassPhase = "entry"; }
    else if (active === "xray") { xray = null; xrayPhase = "entry"; }
    else { calib = null; calibPhase = "entry"; }
    draw();
  };

  const loadCurrent = async (mountFn: typeof Mount) => {
    clearInput();
    const ctrl = controller();
    if (!ctrl) return;
    curPick = ctrl.next();
    curVariant = null; curPickedIdx = -1; curNudge = "";
    if (!curPick) {
      setPhase("done");
      draw();
      return;
    }
    const q = await loadQuestion(curPick.q.id).catch(() => undefined);
    if (!alive) return;
    if (!q || !q.v.length) {
      ctrl.answer("skip", { ms: 500 });
      return loadCurrent(mountFn);
    }
    const vi = Math.floor(rng(seed + ctrl.events.length * 7919)() * q.v.length);
    curVariant = q.v[vi];
    curOrder = isChoice(curVariant) ? shuffleOptions(curVariant, seed + ctrl.events.length * 31) : [];
    curStartedAt = performance.now();
    draw();
    if (curVariant.g) {
      plots ??= await import("./plot.ts").catch(() => undefined);
      if (plots && alive) curPlot = plots.mountPlot(plotHost, curVariant.g);
    }
    if (alive && !isChoice(curVariant) && "a" in curVariant) {
      curMount = mountFn(miHost, curVariant as InputVariant, {
        onSubmit: () => submitInput(),
        onChange: () => { curNudge = ""; },
      });
      curMount.focus(0);
    }
  };

  const submitAnswer = async (out: Outcome, opts: { tag?: string; passed?: string[] } = {}) => {
    const ctrl = controller();
    if (!ctrl || !curPick || busy) return;
    busy = true;
    const ms = Math.max(200, Math.round(performance.now() - curStartedAt));
    ctrl.answer(out, { ...opts, ms });
    if (ctrl.isDone) {
      clearInput();
      curPick = null; curVariant = null;
      setPhase("done");
      busy = false;
      draw();
      return;
    }
    busy = false;
    await loadCurrent(mountMathInput);
  };

  const submitInput = () => {
    if (!curVariant || !("a" in curVariant) || !curMount) return;
    const vals = curMount.values();
    const v = check(curVariant as InputVariant, vals);
    if (v.kind === "nudge") {
      curMount.nudge(v.field, v.code);
      curNudge = v.code;
      return;
    }
    if (v.kind === "right") void submitAnswer("right");
    else void submitAnswer("wrong", { tag: v.tag || undefined, passed: v.passed });
  };

  const submitChoice = () => {
    if (!curVariant || !isChoice(curVariant) || curPickedIdx < 0) return;
    const orig = curOrder[curPickedIdx];
    if (orig === 0) void submitAnswer("right");
    else void submitAnswer("wrong", { tag: curVariant.t?.[orig] || undefined });
  };

  const simulate = (kind: "right" | "trap" | "wrong" | "skip") => {
    if (!curVariant || !curPick) return;
    if (kind === "skip") return void submitAnswer("skip");
    if (kind === "right") return void submitAnswer("right");
    if (kind === "wrong") return void submitAnswer("wrong");
    // "trap": pick first bad rule or wrong option with a skill tag so X-ray split is immediately testable!
    if (isChoice(curVariant)) {
      const tagged = curVariant.t?.findIndex((t, i) => i > 0 && !!t) ?? -1;
      const tag = tagged > 0 ? curVariant.t?.[tagged] : curVariant.t?.[1];
      return void submitAnswer("wrong", { tag: tag || curPick.uses[0] });
    }
    const bad = (curVariant as InputVariant).bad?.[0];
    if (bad) return void submitAnswer("wrong", { tag: bad[1] || undefined, passed: bad[3] });
    return void submitAnswer("wrong", { tag: curPick.uses[0] });
  };

  // ---- Renderers ----

  const skillName = (id: string) => { const n = g.byId.get(id); return n ? title(n) : id; };
  const lastEvent = () => controller()?.events.at(-1);

  const renderChrome = () => {
    const tab = (id: ProtoId, label: string) => html`
      <button type="button" class="pt-tab ${active === id ? "on" : ""}" aria-pressed=${active === id}
        @click=${() => { if (active === id) return; clearInput(); active = id; draw(); if (phase() === "run") void loadCurrent(mountMathInput); }}>
        ${label}
      </button>`;
    return html`<header class="pt-chrome" aria-label=${L("Pengalih prototipe", "Prototype switcher")}>
      <div class="pt-tabs" role="tablist">
        ${tab("compass", L("1 · Kompas", "1 · Compass"))}
        ${tab("xray", L("2 · Rontgen", "2 · X-Ray"))}
        ${tab("calib", L("3 · Kalibrasi", "3 · Calibrate"))}
      </div>
      <div class="pt-utils">
        <button type="button" class="pt-chip ${simOpen ? "on" : ""}" @click=${() => { simOpen = !simOpen; draw(); }}>${L("Simulasi", "Simulate")}</button>
        <button type="button" class="pt-chip ${inspectorOpen ? "on" : ""}" @click=${() => { inspectorOpen = !inspectorOpen; draw(); }}>${L("Intip model", "Model")}</button>
        <button type="button" class="pt-ico" aria-label=${L("Ulang", "Reset")} title=${L("Ulang", "Reset")} @click=${resetActive}>${icon("restart")}</button>
        <button type="button" class="pt-ico" aria-label=${L("Ganti tema", "Toggle theme")} title=${L("Ganti tema", "Toggle theme")} @click=${() => { toggleTheme(); draw(); }}>${icon(isDark() ? "light" : "dark")}</button>
        <a class="pt-ico" href="#/" aria-label=${L("Keluar", "Exit")} title=${L("Keluar", "Exit")}>${icon("close")}</a>
      </div>
    </header>
    ${simOpen && phase() === "run" ? html`<div class="pt-sim" role="group" aria-label=${L("Simulasi jawaban", "Answer simulator")}>
      <span class="label-s muted">${L("Simulasi:", "Simulate:")}</span>
      <button type="button" class="pt-sbtn good" @click=${() => simulate("right")}>${L("✓ Benar", "✓ Right")}</button>
      <button type="button" class="pt-sbtn split" @click=${() => simulate("trap")}>${L("~ Jebakan", "~ Trap")}</button>
      <button type="button" class="pt-sbtn bad" @click=${() => simulate("wrong")}>${L("✗ Salah acak", "✗ Wrong")}</button>
      <button type="button" class="pt-sbtn" @click=${() => simulate("skip")}>${L("? Belum tahu", "? Skip")}</button>
    </div>` : nothing}`;
  };

  const renderInspector = () => {
    if (!inspectorOpen) return nothing;
    const ctrl = controller();
    const evs = ctrl?.events ?? [];
    const snap = snapshot(g, evs, seed);
    const last = lastEvent();
    const totalMs = evs.reduce((s, e) => s + (e.ms ?? 0), 0);
    return html`<aside class="pt-insp" aria-label=${L("Inspektor model", "Model inspector")}>
      <div class="pt-insp-hd">
        <strong class="title-s">${L("Intip model (hanya memori)", "Live model (memory only)")}</strong>
        <button type="button" class="pt-ico" aria-label=${L("Tutup", "Close")} @click=${() => { inspectorOpen = false; draw(); }}>${icon("close")}</button>
      </div>
      <div class="pt-insp-stats">
        <div><b>${evs.length}</b><span>${L("Jawaban", "Answers")}</span></div>
        <div><b>${Math.round(totalMs / 1000)}d</b><span>${L("Waktu", "Time")}</span></div>
        <div><b>${snap.provedCount}</b><span>${L("Bisa", "Proved")}</span></div>
        <div><b>${snap.missedCount}</b><span>${L("Perlu ulang", "Gap")}</span></div>
        <div><b>${snap.unsureCount}</b><span>${L("Belum cek", "Unsure")}</span></div>
      </div>
      <div class="pt-insp-sec">
        <div class="label-m muted">${L("Rekomendasi teratas", "Top recommendations")}</div>
        ${snap.topStart.slice(0, 4).map((r) => html`<div class="pt-insp-row">
          <span class="pt-tier t${r.tier}">T${r.tier}</span>
          <span>${skillName(r.id)}</span>
          <span class="muted label-s">${r.id}</span>
        </div>`)}
      </div>
      ${last ? html`<div class="pt-insp-sec">
        <div class="label-m muted">${L("Jawaban terakhir", "Last event")}</div>
        <code class="pt-code">${JSON.stringify({ q: last.q, uses: last.uses, out: last.out, tag: last.tag, passed: last.passed, ms: last.ms })}</code>
      </div>` : html`<p class="label-s muted">${L("Belum ada jawaban tercatat. Pilihan awal tidak memalsukan bukti.", "No answers recorded yet. Self-selection adds zero proof.")}</p>`}
    </aside>`;
  };

  const renderQuestionCard = () => {
    const v = curVariant;
    if (!curPick || !v) return html`<div class="pt-wait"><md-circular-progress indeterminate></md-circular-progress></div>`;
    const isMc = isChoice(v);
    return html`<div class="pt-qwrap">
      <div class="pt-prompt">${text(v.p)}</div>
      ${v.f ? html`<div class="figure">${svg(v.f)}</div>` : nothing}
      ${v.g ? plotHost : nothing}
      ${isMc ? html`<div class="pt-opts" role="radiogroup" aria-label=${L("Pilihan jawaban", "Answer choices")}>
        ${curOrder.map((orig, i) => html`<button type="button" class="pt-opt ${curPickedIdx === i ? "on" : ""}" aria-pressed=${curPickedIdx === i}
          @click=${() => { curPickedIdx = i; draw(); }}>
          <span class="pt-opt-k">${String.fromCharCode(65 + i)}</span>
          <span class="pt-opt-v">${v.o[orig].startsWith("<svg") ? svg(v.o[orig]) : rich(v.o[orig])}</span>
        </button>`)}
      </div>
      <div class="pt-qacts">
        <md-text-button type="button" @click=${() => submitAnswer("skip")}>${L("Belum tahu", "Not sure")}</md-text-button>
        <md-filled-button type="button" ?disabled=${curPickedIdx < 0} @click=${submitChoice}>${L("Jawab", "Submit")}</md-filled-button>
      </div>` : html`
        ${miHost}
        ${curNudge ? html`<p class="pt-nudge label-m">${L("Periksa lagi bentuk jawabanmu.", "Check the form of your answer.")}</p>` : nothing}
        <div class="pt-qacts">
          <md-text-button type="button" @click=${() => submitAnswer("skip")}>${L("Belum tahu", "Not sure")}</md-text-button>
          <span class="muted label-s">${L("Tekan cek di papan tik", "Use check on keypad")}</span>
        </div>`}
      ${simOpen ? html`<div class="pt-meta label-s muted">
        <span>${curPick.q.id}</span> · <span>${curPick.combo ? L(`Gabungan (${curPick.uses.length})`, `Compound (${curPick.uses.length})`) : L("Satuan", "Single")}</span>
        ${showAnsKey ? html` · <span>${isChoice(v) ? v.o[0] : (v as InputVariant).a.join(", ")}</span>` : html` · <button type="button" class="pt-link" @click=${() => { showAnsKey = true; draw(); }}>${L("Lihat kunci", "Peek key")}</button>`}
      </div>` : nothing}
    </div>`;
  };

  // ---- UI 1: Kompas Cepat (Calm M3 Focus Stepper) ----

  const renderCompass = () => {
    if (compassPhase === "entry") {
      const counts: Record<ScopeId, number> = {
        basics: new CompassController(g, "basics", seed).scopeCount,
        precalc: new CompassController(g, "precalc", seed).scopeCount,
        calculus: new CompassController(g, "calculus", seed).scopeCount,
      };
      return html`<section class="pt-view pt-compass">
        <div class="pt-hero">
          <span class="pt-kicker">${L("Alur 1 · Kompas Cepat", "Flow 1 · Quick Compass")}</span>
          <h1 class="wide">${L("Mau mulai dicek dari mana?", "Where should we start checking?")}</h1>
          <p class="body-l muted">${L("Ruang lingkup dipersempit agar cukup 8 sampai 9 soal saja. Materi di luar pilihan tetap bisa kamu uji kapan saja.", "Narrowing the scope keeps this to 8 or 9 questions. Everything else stays available later.")}</p>
        </div>
        <div class="pt-scope-list">
          ${SCOPES.map((s) => html`<button type="button" class="pt-scope-card ${compassScope === s.id ? "on" : ""}" @click=${() => { compassScope = s.id; draw(); }}>
            <div class="pt-sc-body">
              <span class="title-m">${L(s.titleId, s.titleEn)}</span>
              <span class="body-m muted">${L(s.subId, s.subEn)}</span>
            </div>
            <div class="pt-sc-meta label-m">
              <span>${counts[s.id]} ${L("materi", "skills")}</span>
              <span class="muted">${s.mins}</span>
            </div>
          </button>`)}
        </div>
        <md-filled-button type="button" class="pt-cta" @click=${() => {
          compass = new CompassController(g, compassScope, seed);
          compassPhase = "run";
          void loadCurrent(mountMathInput);
        }}>${icon("play", "icon")}${L("Mulai kompas", "Start compass")}</md-filled-button>
      </section>`;
    }

    if (compassPhase === "run" && compass) {
      const n = compass.events.length;
      const inTopic = compass.inTopicCheck;
      const topicName = inTopic ? title(g.topic.get(inTopic)!) : "";
      const dots = Array.from({ length: compass.targetMax }, (_, i) => i < n ? "done" : i === n ? "now" : "");
      return html`<section class="pt-view pt-compass">
        <div class="pt-c-head">
          <div class="pt-c-top">
            <span class="label-l">${inTopic ? L(`Cek cepat: ${topicName}`, `Quick check: ${topicName}`) : L(`Soal ${Math.min(n + 1, compass.targetMax)} dari ~${compass.targetMax}`, `Question ${Math.min(n + 1, compass.targetMax)} of ~${compass.targetMax}`)}</span>
            ${compass.canFinishEarly ? html`<md-text-button type="button" @click=${() => { compass!.finishEarly(); clearInput(); compassPhase = "done"; draw(); }}>${L("Cukup dulu, lihat hasil", "See results now")}</md-text-button>` : nothing}
          </div>
          ${inTopic ? nothing : html`<div class="pt-dots" aria-hidden="true">${dots.map((cls) => html`<i class=${cls}></i>`)}</div>`}
        </div>
        ${renderQuestionCard()}
      </section>`;
    }

    if (!compass) return nothing;
    const snap = snapshot(g, compass.events, seed);
    const first = snap.topStart[0];
    const lastMiss = [...compass.events].reverse().find((e) => e.out !== "right");
    const unchecked = compass.uncheckedTopics(snap);
    return html`<section class="pt-view pt-compass">
      <div class="pt-c-result-hero">
        <span class="pt-kicker">${L("Rekomendasi hari pertama", "Day-1 starting point")}</span>
        <h1 class="wide">${first ? skillName(first.id) : L("Hasil cek awalmu sudah kuat", "Your check looks solid")}</h1>
        <p class="body-m">${lastMiss
          ? L(`Tadi langkah ${skillName(lastMiss.tag ?? lastMiss.uses[0])} sempat terhenti. Kita mulai dari fondasi yang paling dekat dengan itu.`, `You paused on ${skillName(lastMiss.tag ?? lastMiss.uses[0])}. Starting right at the closest foundation.`)
          : L("Tidak ada hambatan besar di soal yang dicek. Kamu bisa langsung lanjut ke materi berikutnya.", "No major gaps appeared in what was checked. You can move straight ahead.")}</p>
        ${compass.slowFlags.length ? html`<p class="pt-soft-note label-m">${icon("timer")} ${L(`${compass.slowFlags.length} jawaban benar butuh lebih dari 18 detik — kecepatan cukup dilatih sambil jalan, tanpa tes 24 soal di awal.`, `${compass.slowFlags.length} right answers took over 18s — fluency can be built during practice instead of a 24-question upfront test.`)}</p>` : nothing}
      </div>

      <div class="pt-checked-box">
        <h2 class="title-s">${L("Yang sudah dicek", "Checked so far")}</h2>
        <div class="pt-pill-row">
          <span class="pt-stat-pill good">${icon("check")} ${snap.provedCount} ${L("terkonfirmasi bisa", "confirmed")}</span>
          <span class="pt-stat-pill bad">${icon("close")} ${snap.missedCount} ${L("perlu diperkuat", "to review")}</span>
        </div>
      </div>

      <details class="pt-uncheck">
        <summary><span class="title-s">${L(`Belum dicek (${snap.unsureCount} materi)`, `Not checked yet (${snap.unsureCount} skills)`)}</span><span class="muted label-m">${L("Uji 3 soal kapan saja", "3-question check anytime")}</span></summary>
        <div class="pt-topic-list">
          ${unchecked.map((t) => html`<div class="pt-topic-row">
            <span>${title(t)}</span>
            <md-filled-tonal-button type="button" @click=${() => {
              compass!.startTopicCheck(t.id);
              compassPhase = "run";
              void loadCurrent(mountMathInput);
            }}>${L("Uji 3 soal", "Check 3 Qs")}</md-filled-tonal-button>
          </div>`)}
        </div>
      </details>

      <div class="pt-done-acts">
        <md-outlined-button type="button" @click=${resetActive}>${L("Coba lingkup lain", "Try another scope")}</md-outlined-button>
        <md-filled-button type="button" @click=${() => { active = "xray"; draw(); }}>${L("Bandingkan: 2 · Rontgen", "Compare: 2 · X-Ray")}</md-filled-button>
      </div>
    </section>`;
  };

  // ---- UI 2: Rontgen & Zoom-In (Live Skill-Chain / X-Ray Lab) ----

  const renderXRay = () => {
    if (xrayPhase === "entry") {
      return html`<section class="pt-view pt-xray">
        <div class="pt-hero">
          <span class="pt-kicker xray">${L("Alur 2 · Rontgen & Zoom-In", "Flow 2 · X-Ray & Zoom-In")}</span>
          <h1 class="wide">${L("Ketuk tingkat terakhir yang terasa akrab", "Tap the highest level that feels familiar")}</h1>
          <p class="body-l muted">${L("Mulai dari soal gabungan di tingkat itu. Jika jawabanmu salah karena jebakan spesifik, sistem langsung memisahkan langkah yang bisa dan yang macet.", "Starts with a compound problem at that level. Specific mistakes split credited steps from the exact gap; unclear misses zoom into single checks.")}</p>
        </div>
        <div class="pt-ladder" role="radiogroup" aria-label=${L("Tangga tingkat soal", "Problem ladder")}>
          ${RUNGS.slice().reverse().map((r) => html`<button type="button" class="pt-rung ${xrayRung === r.idx ? "on" : ""}" @click=${() => { xrayRung = r.idx; draw(); }}>
            <span class="pt-rung-n">${r.idx + 1}</span>
            <div class="pt-rung-tex">${tex(r.tex)}</div>
            <div class="pt-rung-txt">
              <strong class="title-s">${L(r.labelId, r.labelEn)}</strong>
              <span class="label-s muted">${L(r.subId, r.subEn)}</span>
            </div>
          </button>`)}
        </div>
        <md-filled-button type="button" class="pt-cta" @click=${() => {
          xray = new XRayController(g, xrayRung, seed);
          xrayPhase = "run";
          void loadCurrent(mountMathInput);
        }}>${icon("play", "icon")}${L("Mulai rontgen", "Start X-ray")}</md-filled-button>
      </section>`;
    }

    if (xrayPhase === "run" && xray) {
      const isIso = xray.mode === "isolate";
      const usesCount = curPick?.uses.length ?? 1;
      return html`<section class="pt-view pt-xray">
        <div class="pt-xr-ribbon ${isIso ? "iso" : "scan"}">
          <div class="pt-xr-mode">
            ${icon(isIso ? "focus" : "insights")}
            <span>${isIso ? L("Telusuri akar · Mengecek 1 langkah", "Zoom-in · Checking 1 step") : L(`Rontgen · Mengecek ${usesCount} keterampilan`, `X-Ray · Scanning ${usesCount} skills`)}</span>
          </div>
          <div class="pt-xr-meta">
            <span class="label-m">${xray.events.length + 1}/${xray.max}</span>
            <div class="pt-rung-dots" aria-label=${L(`Tingkat ${xray.rung + 1}`, `Rung ${xray.rung + 1}`)}>
              ${RUNGS.map((r) => html`<i class=${r.idx === xray!.rung ? "on" : r.idx < xray!.rung ? "past" : ""}></i>`)}
            </div>
          </div>
        </div>
        ${xray.lastFeedback ? html`<div class="pt-xr-fb ${xray.lastFeedback.tone}">${L(xray.lastFeedback.id, xray.lastFeedback.en)}</div>` : nothing}
        ${renderQuestionCard()}
        ${xray.canFinishEarly ? html`<div class="pt-early-row"><md-text-button type="button" @click=${() => { xray!.finishEarly(); clearInput(); xrayPhase = "done"; draw(); }}>${L("Lihat peta rontgen sekarang", "See X-ray map now")}</md-text-button></div>` : nothing}
      </section>`;
    }

    if (!xray) return nothing;
    const snap = snapshot(g, xray.events, seed);
    const first = snap.topStart[0];
    return html`<section class="pt-view pt-xray">
      <div class="pt-hero compact">
        <span class="pt-kicker xray">${L("Peta Rontgen", "X-Ray Map")}</span>
        <h1 class="wide">${first ? L(`Mulai dari ${skillName(first.id)}`, `Start at ${skillName(first.id)}`) : L("Semua tingkat yang dicek lolos", "Every checked rung passed")}</h1>
        <p class="body-m muted">${L(`${xray.events.length} soal total · ${snap.provedCount} keterampilan dipastikan bisa · ${snap.missedCount} titik lemah ditemukan.`, `${xray.events.length} questions total · ${snap.provedCount} skills proved · ${snap.missedCount} gaps found.`)}</p>
      </div>
      <div class="pt-chains">
        ${xray.trace.map((rec) => html`<article class="pt-chain-card">
          <div class="pt-chain-hd">
            <span class="label-m muted">${L(`Tingkat ${rec.rung + 1} · ${rec.q}`, `Rung ${rec.rung + 1} · ${rec.q}`)}</span>
            <span class="pt-badge ${rec.out === "right" ? "good" : rec.tag ? "split" : "warn"}">${L(rec.summaryId, rec.summaryEn)}</span>
          </div>
          <div class="pt-chain-nodes">
            ${rec.uses.map((id) => {
              const isBlamed = rec.tag === id;
              const isCredited = rec.out === "right" || !!rec.passed?.includes(id);
              const cls = isBlamed ? "bad" : isCredited ? "good" : "unk";
              return html`<span class="pt-node ${cls}">${isBlamed ? "✗" : isCredited ? "✓" : "?"} ${skillName(id)}</span>`;
            })}
          </div>
          ${rec.children.length ? html`<div class="pt-chain-kids">
            <span class="label-s muted">${L("Cek satuan lanjutan:", "Follow-up single checks:")}</span>
            ${rec.children.map((ch) => html`<span class="pt-node ${ch.out === "right" ? "good" : "bad"}">${ch.out === "right" ? "✓" : "✗"} ${skillName(ch.uses[0])}</span>`)}
          </div>` : nothing}
        </article>`)}
      </div>
      <div class="pt-done-acts">
        <md-outlined-button type="button" @click=${resetActive}>${L("Ulang rontgen", "Run again")}</md-outlined-button>
        <md-filled-button type="button" @click=${() => { active = "calib"; draw(); }}>${L("Bandingkan: 3 · Kalibrasi", "Compare: 3 · Calibrate")}</md-filled-button>
      </div>
    </section>`;
  };

  // ---- UI 3: Kalibrasi + Cek Batas (Tactile Split-Card Studio) ----

  const renderCalib = () => {
    if (calibPhase === "entry") {
      const canCount = CALIB_BANDS.filter((b) => calibRatings[b.id] === "can").length;
      const unsureCount = CALIB_BANDS.filter((b) => calibRatings[b.id] === "unsure").length;
      return html`<section class="pt-view pt-calib">
        <div class="pt-hero">
          <span class="pt-kicker calib">${L("Alur 3 · Kalibrasi + Cek Batas", "Flow 3 · Self-Rating + Boundary Check")}</span>
          <h1 class="wide">${L("Seberapa akrab contoh ini?", "How familiar do these look?")}</h1>
          <p class="body-l muted">${L("Pilihanmu hanya mengatur urutan 5 soal cek batas. Tidak ada materi yang dianggap lulus sebelum benar-benar diuji.", "Your ratings only aim 5 boundary questions. Nothing is marked proved until actually tested.")}</p>
        </div>
        <div class="pt-grid">
          ${CALIB_BANDS.map((b) => html`<div class="pt-card">
            <div class="pt-card-tex">${tex(b.tex)}</div>
            <div class="title-s">${L(b.labelId, b.labelEn)}</div>
            <div class="pt-seg" role="radiogroup" aria-label=${L(b.labelId, b.labelEn)}>
              ${(["can", "unsure", "new"] as SelfRate[]).map((rt) => html`<button type="button" class="${calibRatings[b.id] === rt ? `on ${rt}` : ""}" aria-pressed=${calibRatings[b.id] === rt}
                @click=${() => { calibRatings[b.id] = rt; draw(); }}>
                ${rt === "can" ? L("Bisa", "Can") : rt === "unsure" ? L("Ragu", "Unsure") : L("Asing", "New")}
              </button>`)}
            </div>
          </div>`)}
        </div>
        <div class="pt-sticky-cta">
          <span class="label-m muted">${L(`${canCount} bisa · ${unsureCount} ragu · hanya mengarahkan 5 soal`, `${canCount} can · ${unsureCount} unsure · guides 5 checks`)}</span>
          <md-filled-button type="button" @click=${() => {
            calib = new CalibController(g, calibRatings, seed);
            calibPhase = "run";
            void loadCurrent(mountMathInput);
          }}>${icon("play", "icon")}${L("Mulai cek batas (5 soal)", "Start boundary check (5 Qs)")}</md-filled-button>
        </div>
      </section>`;
    }

    if (calibPhase === "run" && calib) {
      const m = calib.currentMeta;
      const idx = calib.events.length + 1;
      return html`<section class="pt-view pt-calib">
        <div class="pt-cal-top">
          <span class="pt-float-pill">${m ? L(m.purposeId, m.purposeEn) : L("Cek batas", "Boundary check")} · ${Math.min(idx, calib.totalPlanned)}/${calib.totalPlanned}</span>
          <div class="pt-cal-bar"><i style="width:${Math.min(100, (calib.events.length / Math.max(1, calib.totalPlanned)) * 100)}%"></i></div>
        </div>
        <div class="pt-cal-card">${renderQuestionCard()}</div>
      </section>`;
    }

    if (!calib) return nothing;
    const rows = calib.comparison();
    const snap = snapshot(g, calib.events, seed);
    const first = snap.topStart[0];
    return html`<section class="pt-view pt-calib">
      <div class="pt-hero compact">
        <span class="pt-kicker calib">${L("Perasaanmu vs. Hasil Cek", "Self-rating vs. Check result")}</span>
        <h1 class="wide">${first ? L(`Mulai dari ${skillName(first.id)}`, `Start at ${skillName(first.id)}`) : L("Batas kemampuanmu terlihat jelas", "Your boundary is mapped")}</h1>
        <p class="body-m muted">${L(`${calib.events.length} soal selesai. Bandingkan perkiraan awalmu dengan hasil nyata di tiap bagian.`, `${calib.events.length} questions done. Compare your initial estimate with actual results per band.`)}</p>
      </div>
      <div class="pt-cmp-list">
        ${rows.map((r) => html`<div class="pt-cmp-row">
          <div class="pt-cmp-main">
            <strong class="title-s">${L(r.band.labelId, r.band.labelEn)}</strong>
            <div class="pt-cmp-pair label-m">
              <span class="muted">${L("Perasaanmu:", "Felt:")} ${r.felt === "can" ? L("Bisa", "Can") : r.felt === "unsure" ? L("Ragu", "Unsure") : L("Asing", "New")}</span>
              <span>→</span>
              <span class="pt-badge ${r.status === "match" || r.status === "stronger" ? "good" : r.status === "weaker" ? "split" : "unk"}">${L(r.noteId, r.noteEn)}</span>
            </div>
          </div>
          ${r.outs.length ? html`<span class="label-m muted">${r.outs.filter((o) => o === "right").length}/${r.outs.length}</span>`
            : html`<md-filled-tonal-button type="button" @click=${() => {
              calib!.addBandCheck(r.band.id);
              calibPhase = "run";
              void loadCurrent(mountMathInput);
            }}>${L("Uji 3 soal", "Check 3 Qs")}</md-filled-tonal-button>`}
        </div>`)}
      </div>
      <div class="pt-done-acts">
        <md-outlined-button type="button" @click=${resetActive}>${L("Atur ulang kartu", "Reset cards")}</md-outlined-button>
        <md-filled-button type="button" @click=${() => { active = "compass"; draw(); }}>${L("Bandingkan: 1 · Kompas", "Compare: 1 · Compass")}</md-filled-button>
      </div>
    </section>`;
  };

  function draw() {
    if (!alive) return;
    render(html`<div class="pt-shell ${inspectorOpen ? "with-insp" : ""}">
      ${renderChrome()}
      <div class="pt-stage">
        <div class="pt-main">
          ${active === "compass" ? renderCompass() : active === "xray" ? renderXRay() : renderCalib()}
        </div>
        ${renderInspector()}
      </div>
    </div>`, root);
  }

  draw();
  return () => { alive = false; clearInput(); };
}
