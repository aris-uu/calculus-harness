// Full structured Question Template Editor for all 9 kinds, steps, hints, live variation preview, and answer/working tester.
import { html, nothing, type TemplateResult } from "lit";
import type { ChoiceVariant, FlawVariant, GraphVariant, InputVariant, LineVariant, MatchVariant, OrderVariant, PlotSpec, SignsVariant, TapVariant, Variant } from "../data.ts";
import type { QKind } from "../engine.ts";
import { L } from "../i18n.ts";
import { icon } from "../icon.ts";
import type { Line } from "../lines.ts";
import { say } from "../parts.ts";
import { mountPlot, type PlotView } from "../plot.ts";
import { tex, text } from "../tex.ts";
import {
  studioApi,
  svgDataUrl,
  type BadEntry,
  type CurriculumNode,
  type FigSpec,
  type GenCall,
  type GeneratorEntry,
  type LessonSource,
  type McSide,
  type McWrong,
  type QuestionTemplate,
  type StepSource,
  type TestAnswerResponse,
} from "./api.ts";

const ALL_KINDS: QKind[] = ["input", "mc", "tap", "flaw", "order", "match", "signs", "numline", "graph"];
const INPUT_FORMS = ["", "any", "decimal", "fraction", "lowest", "expanded", "factored", "single", "surd", "ratden", "primes"];

export interface QuestionEditorState {
  owner: string;
  questions: QuestionTemplate[];
  selected: number;
  dirty: boolean;
  saving: boolean;
  rawMode: boolean;
  rawText: string;
  rawError: string;
  addKind: QKind;
  // Live preview state
  previewBusy: boolean;
  previewError: string;
  previewVariants: Variant[];
  previewIdx: number;
  previewCount: number;
  mountedPlot?: PlotView;
  mountedPlotKey?: string;
  // Tester state
  testTyped: string[];
  testLines: Line[];
  testJsonValue: string;
  testBusy: boolean;
  testResult: TestAnswerResponse | null;
  testError: string;
}

export function starterQuestion(kind: QKind): QuestionTemplate {
  switch (kind) {
    case "input":
      return { kind: "input", prompt: "Hitung $#a# + #b#$.", params: { a: "2..9", b: "2..9" }, let: { res: "a + b" }, ans: "res", steps: [{ do: "Jumlahkan", line: "#a# + #b# = #res#", a: "res" }] };
    case "mc":
      return { kind: "mc", prompt: "Pilih jawaban yang benar.", right: "$1$", wrongs: ["$0$", "$-1$", "$2$"] };
    case "tap":
      return { kind: "tap", prompt: "Ketuk bagian yang diminta.", expr: "<<a:x^2>> + <<b:3x>>", right: "a", wrong: { b: ["", "Bukan suku kuadrat."] } };
    case "flaw":
      return { kind: "flaw", prompt: "Temukan langkah pertama yang salah.", lines: ["$2(x+3) = 2x + 3$", "$2x = 6$", "$x = 3$"], wrong: 0, fix: "$2(x+3) = 2x + 6$" };
    case "order":
      return { kind: "order", prompt: "Urutkan langkah dari awal ke akhir.", items: ["Langkah 1", "Langkah 2", "Langkah 3"], extra: [] };
    case "match":
      return { kind: "match", prompt: "Pasangkan setiap fungsi dengan turunannya.", pairs: [["$x^2$", "$2x$"], ["$x^3$", "$3x^2$"]], extra: [] };
    case "signs":
      return { kind: "signs", prompt: "Lengkapi tabel tanda $f'(x)$.", points: ["-1", "2"], rows: [["f'", "+-+", "00"]] };
    case "numline":
      return { kind: "numline", prompt: "Gambar himpunan penyelesaian pada garis bilangan.", lo: -5, hi: 5, sets: [[-2, 3, "[)"]] };
    case "graph":
      return { kind: "graph", prompt: "Tentukan titik pada grafik.", plot: { x: [-5, 5], y: [-5, 5], fns: ["x**2"] as unknown as PlotSpec["fns"] }, task: { t: "point", x: 0, y: 0, tol: 0.3 } };
  }
}

export function initQuestionEditorState(owner: string, questions: QuestionTemplate[]): QuestionEditorState {
  const list = structuredClone(questions);
  return {
    owner,
    questions: list,
    selected: 0,
    dirty: false,
    saving: false,
    rawMode: false,
    rawText: list[0] ? JSON.stringify(list[0], null, 2) : "",
    rawError: "",
    addKind: "input",
    previewBusy: false,
    previewError: "",
    previewVariants: [],
    previewIdx: 0,
    previewCount: 8,
    testTyped: [""],
    testLines: [{ l: "", x: "" }],
    testJsonValue: "",
    testBusy: false,
    testResult: null,
    testError: "",
  };
}

export function destroyQuestionPlot(state: QuestionEditorState): void {
  state.mountedPlot?.destroy();
  state.mountedPlot = undefined;
  state.mountedPlotKey = undefined;
}

export function syncQuestionPlotPreview(root: HTMLElement, state: QuestionEditorState): void {
  const host = root.querySelector<HTMLElement>("[data-studio-q-plot]");
  const v = state.previewVariants[state.previewIdx];
  const spec = v?.g;
  if (!host || !spec) {
    destroyQuestionPlot(state);
    return;
  }
  const key = `${state.selected}:${state.previewIdx}:${JSON.stringify(spec)}`;
  if (key === state.mountedPlotKey) return;
  destroyQuestionPlot(state);
  state.mountedPlotKey = key;
  try {
    host.replaceChildren();
    state.mountedPlot = mountPlot(host, spec);
  } catch {
    host.replaceChildren();
  }
}

const isGen = (v: unknown): v is GenCall => typeof v === "object" && v !== null && "$gen" in v;
const isExpr = (v: unknown): v is { $expr: string } => typeof v === "object" && v !== null && "$expr" in v;
const isFn = (v: unknown): v is { $fn: string } => typeof v === "object" && v !== null && "$fn" in v;

function paramTypeOf(val: unknown): "range" | "expr" | "fn" | "json" {
  if (typeof val === "string" && /^-?\d+\.\.-?\d+$/.test(val.trim())) return "range";
  if (isExpr(val)) return "expr";
  if (isFn(val)) return "fn";
  return "json";
}

function normalizeBadEntry(val: BadEntry): [string, string] {
  if (typeof val === "string") return [val, ""];
  return [val[0] ?? "", val[1] ?? ""];
}

function normalizeMcWrong(w: McWrong): { side: McSide; tag: string; msg: string } {
  if (Array.isArray(w)) return { side: w[0], tag: w[1] ?? "", msg: w[2] ?? "" };
  return { side: w, tag: "", msg: "" };
}

function packMcWrong(side: McSide, tag: string, msg: string): McWrong {
  if (!tag && !msg) return side;
  return [side, tag, msg];
}

function sampleJsonHint(kind: QKind): string {
  switch (kind) {
    case "mc": return "0";
    case "tap": return '["a"]';
    case "flaw": return "0";
    case "order": return "[0, 1, 2]";
    case "match": return "[0, 1]";
    case "signs": return '[{"s": "+-+", "z": "00"}]';
    case "numline": return "[[-2, 3, true, false]]";
    case "graph": return "[0, 0]";
    default: return "";
  }
}

function derivedHints(q: QuestionTemplate, lesson: LessonSource | null): { level: number; label: string; body: string }[] {
  const firstStep = q.steps?.[0];
  return [
    { level: 1, label: L("Level 1 · Arah langkah", "Level 1 · Step direction"), body: firstStep?.do || L("(Belum ada steps[0].do)", "(No steps[0].do)") },
    { level: 2, label: L("Level 2 · Pertanyaan pemandu", "Level 2 · Guiding question"), body: firstStep?.ask || L("(Opsional: isi steps[0].ask)", "(Optional: set steps[0].ask)") },
    { level: 3, label: L("Level 3 · Aturan / alasan", "Level 3 · Rule / reason"), body: firstStep?.why || lesson?.rule || L("(Dari steps[].why atau lesson.rule)", "(From steps[].why or lesson.rule)") },
    { level: 4, label: L("Level 4 · Contoh serupa", "Level 4 · Similar example"), body: L("Otomatis memakai variasi lain dari template soal ini.", "Automatically uses another variant of this template.") },
    { level: 5, label: L("Level 5 · Baris langkah", "Level 5 · Worked step line"), body: firstStep?.line || firstStep?.a || L("(Dari steps[].line / a)", "(From steps[].line / a)") },
    { level: 6, label: L("Level 6 · Kunci penuh", "Level 6 · Full solution key"), body: q.steps?.length ? L(`${q.steps.length} langkah + msg`, `${q.steps.length} steps + msg`) : L("Jawaban akhir langsung", "Final answer directly") },
  ];
}

export function renderQuestionEditor(opts: {
  state: QuestionEditorState;
  nodes: CurriculumNode[];
  lesson: LessonSource | null;
  figureGenerators: GeneratorEntry[];
  redraw: () => void;
  onSaved: (questions: QuestionTemplate[]) => void;
}): TemplateResult {
  const { state, nodes, lesson, figureGenerators, redraw, onSaved } = opts;
  const markDirty = () => { state.dirty = true; redraw(); };

  if (state.selected >= state.questions.length) state.selected = Math.max(0, state.questions.length - 1);
  const current = state.questions[state.selected] as QuestionTemplate | undefined;

  const selectIndex = (idx: number) => {
    state.selected = idx;
    state.rawMode = false;
    state.rawError = "";
    state.rawText = state.questions[idx] ? JSON.stringify(state.questions[idx], null, 2) : "";
    state.previewVariants = [];
    state.previewIdx = 0;
    state.previewError = "";
    state.testResult = null;
    state.testError = "";
    destroyQuestionPlot(state);
    redraw();
  };

  const addQuestion = () => {
    state.questions.push(starterQuestion(state.addKind));
    state.dirty = true;
    selectIndex(state.questions.length - 1);
  };

  const duplicateQuestion = (idx: number) => {
    const copy = structuredClone(state.questions[idx]);
    state.questions.splice(idx + 1, 0, copy);
    state.dirty = true;
    selectIndex(idx + 1);
  };

  const moveQuestion = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= state.questions.length) return;
    const [item] = state.questions.splice(idx, 1);
    state.questions.splice(target, 0, item);
    state.dirty = true;
    selectIndex(target);
  };

  const deleteQuestion = (idx: number) => {
    state.questions.splice(idx, 1);
    state.dirty = true;
    selectIndex(Math.min(idx, Math.max(0, state.questions.length - 1)));
  };

  const saveAll = async () => {
    if (state.rawMode && current) {
      try {
        state.questions[state.selected] = JSON.parse(state.rawText) as QuestionTemplate;
        state.rawError = "";
      } catch {
        state.rawError = L("JSON mentah tidak valid. Perbaiki sebelum menyimpan.", "Invalid raw JSON. Fix before saving.");
        redraw();
        return;
      }
    }
    state.saving = true;
    redraw();
    try {
      await studioApi.putSkill(state.owner, { questions: { owner: state.owner, questions: state.questions } });
      state.dirty = false;
      onSaved(structuredClone(state.questions));
      say(L("Semua soal disimpan.", "All questions saved."));
    } catch (e) {
      say(e instanceof Error ? e.message : L("Gagal menyimpan soal.", "Failed to save questions."));
    } finally {
      state.saving = false;
      redraw();
    }
  };

  const runPreview = async () => {
    if (!current) return;
    let qPayload = current;
    if (state.rawMode) {
      try {
        qPayload = JSON.parse(state.rawText) as QuestionTemplate;
        state.questions[state.selected] = qPayload;
        state.rawError = "";
      } catch {
        state.rawError = L("JSON mentah tidak valid.", "Invalid raw JSON.");
        redraw();
        return;
      }
    }
    state.previewBusy = true;
    state.previewError = "";
    state.testResult = null;
    state.testError = "";
    redraw();
    try {
      const res = await studioApi.preview({ owner: state.owner, question: qPayload, variants: state.previewCount });
      if (!res.ok) {
        state.previewError = (res.errors ?? []).map((e) => (typeof e === "string" ? e : e.message)).join("; ") || L("Pratinjau gagal.", "Preview failed.");
        state.previewVariants = [];
      } else {
        state.previewVariants = res.question?.v ?? [];
        state.previewIdx = 0;
        const v0 = state.previewVariants[0];
        if (v0 && qPayload.kind === "input") {
          const iv = v0 as InputVariant;
          state.testTyped = Array.from({ length: Math.max(1, iv.a.length) }, () => "");
        } else {
          state.testJsonValue = sampleJsonHint(qPayload.kind);
        }
      }
    } catch (e) {
      state.previewError = e instanceof Error ? e.message : L("Gagal menjalankan pratinjau.", "Preview request failed.");
    } finally {
      state.previewBusy = false;
      destroyQuestionPlot(state);
      redraw();
    }
  };

  const runTestAnswer = async (selfCheck: boolean) => {
    if (!current) return;
    const variant = state.previewVariants[state.previewIdx];
    if (!variant) return;
    state.testBusy = true;
    state.testError = "";
    redraw();
    try {
      if (current.kind === "input") {
        const nonEmptyLines = state.testLines.filter((l) => l.x.trim() || l.l.trim());
        const hasTyped = state.testTyped.some((t) => t.trim());
        state.testResult = await studioApi.testAnswer({
          kind: "input",
          variant,
          ...(hasTyped && !selfCheck ? { typed: state.testTyped } : {}),
          ...(nonEmptyLines.length && !selfCheck ? { lines: nonEmptyLines, lineIndex: nonEmptyLines.length - 1 } : {}),
          selfCheck,
        });
      } else {
        let parsedVal: unknown;
        if (!selfCheck && state.testJsonValue.trim()) {
          try {
            parsedVal = JSON.parse(state.testJsonValue);
          } catch {
            state.testError = L("Nilai uji harus berupa JSON valid.", "Test value must be valid JSON.");
            state.testBusy = false;
            redraw();
            return;
          }
        }
        state.testResult = await studioApi.testAnswer({
          kind: current.kind,
          variant,
          ...(parsedVal !== undefined ? { value: parsedVal } : {}),
          selfCheck,
        });
      }
    } catch (e) {
      state.testError = e instanceof Error ? e.message : L("Gagal menguji jawaban.", "Answer check failed.");
    } finally {
      state.testBusy = false;
      redraw();
    }
  };

  return html`<div class="studio-q-layout">
    <aside class="studio-card studio-q-sidebar">
      <div class="studio-card-head">
        <h2 class="title-m">${L("Daftar soal", "Questions")} (${state.questions.length})</h2>
      </div>
      <div class="studio-inline-row">
        <select aria-label=${L("Jenis soal baru", "New question kind")} .value=${state.addKind}
          @change=${(e: Event) => { state.addKind = (e.target as HTMLSelectElement).value as QKind; redraw(); }}>
          ${ALL_KINDS.map((k) => html`<option value=${k}>${k}</option>`)}
        </select>
        <md-filled-tonal-button type="button" @click=${addQuestion}>${icon("add", "icon")}${L("Tambah", "Add")}</md-filled-tonal-button>
      </div>
      <ul class="group studio-q-list">
        ${state.questions.map((q, idx) => html`
          <li class=${idx === state.selected ? "active" : ""}>
            <div class="studio-q-item">
              <button type="button" class="studio-q-select" @click=${() => selectIndex(idx)}>
                <span class="studio-badge">#${idx + 1}</span>
                <span class="studio-pill">${q.kind}</span>
                <span class="studio-q-snippet body-s">${q.prompt || L("(kosong)", "(empty)")}</span>
              </button>
              <div class="studio-q-mini-acts">
                <button type="button" title=${L("Naik", "Move up")} ?disabled=${idx === 0} @click=${() => moveQuestion(idx, -1)}>↑</button>
                <button type="button" title=${L("Turun", "Move down")} ?disabled=${idx === state.questions.length - 1} @click=${() => moveQuestion(idx, 1)}>↓</button>
                <button type="button" title=${L("Duplikasi", "Duplicate")} @click=${() => duplicateQuestion(idx)}>⧉</button>
                <button type="button" class="danger-txt" title=${L("Hapus", "Delete")} @click=${() => deleteQuestion(idx)}>×</button>
              </div>
            </div>
          </li>`)}
      </ul>
      <div class="studio-actions">
        <md-filled-button class="full" ?disabled=${state.saving} @click=${saveAll}>
          ${state.saving ? L("Menyimpan...", "Saving...") : state.dirty ? L("Simpan semua soal *", "Save all questions *") : L("Simpan semua soal", "Save all questions")}
        </md-filled-button>
      </div>
    </aside>

    <div class="studio-q-main studio-stack">
      ${!current ? html`
        <div class="studio-card studio-empty">
          <p class="title-m">${L("Belum ada soal untuk pemilik ini.", "No questions for this owner yet.")}</p>
          <md-filled-button @click=${addQuestion}>${icon("add", "icon")}${L("Tambah soal pertama", "Add first question")}</md-filled-button>
        </div>
      ` : html`
        <section class="studio-card studio-form">
          <div class="studio-card-head">
            <h2 class="title-m">${L(`Soal #${state.selected + 1}`, `Question #${state.selected + 1}`)} · <code class="studio-code">${current.kind}</code></h2>
            <div class="studio-actions">
              <button type="button" class="chip label-l" aria-pressed=${state.rawMode} @click=${() => {
                if (!state.rawMode) {
                  state.rawText = JSON.stringify(current, null, 2);
                  state.rawMode = true;
                  state.rawError = "";
                } else {
                  try {
                    state.questions[state.selected] = JSON.parse(state.rawText) as QuestionTemplate;
                    state.rawMode = false;
                    state.rawError = "";
                    state.dirty = true;
                  } catch {
                    state.rawError = L("JSON tidak valid.", "Invalid JSON.");
                  }
                }
                redraw();
              }}><span>${state.rawMode ? L("Kembali ke form", "Form mode") : L("JSON mentah", "Raw JSON")}</span></button>
            </div>
          </div>

          ${state.rawMode ? html`
            <textarea rows="20" class="mono" .value=${state.rawText}
              @input=${(e: Event) => { state.rawText = (e.target as HTMLTextAreaElement).value; state.dirty = true; }}></textarea>
            ${state.rawError ? html`<p class="studio-alert error" role="alert">${state.rawError}</p>` : nothing}
          ` : html`
            <div class="studio-grid-2">
              <label class="studio-field">
                <span class="label-l">${L("Jenis soal (kind)", "Question kind")}</span>
                <select .value=${current.kind} @change=${(e: Event) => {
                  const nextKind = (e.target as HTMLSelectElement).value as QKind;
                  const base = starterQuestion(nextKind);
                  state.questions[state.selected] = {
                    ...base,
                    prompt: current.prompt,
                    ...(current.params ? { params: current.params } : {}),
                    ...(current.let ? { let: current.let } : {}),
                    ...(current.where ? { where: current.where } : {}),
                    ...(current.steps ? { steps: current.steps } : {}),
                    ...(current.hints ? { hints: current.hints } : {}),
                    ...(current.msg ? { msg: current.msg } : {}),
                  };
                  markDirty();
                }}>
                  ${ALL_KINDS.map((k) => html`<option value=${k}>${k}</option>`)}
                </select>
              </label>
              <label class="studio-field">
                <span class="label-l">${L("Penjelasan jawaban (msg)", "Right-answer explanation (msg)")}</span>
                <input type="text" .value=${current.msg ?? ""}
                  @input=${(e: Event) => { current.msg = (e.target as HTMLInputElement).value || undefined; markDirty(); }} />
              </label>
            </div>

            <label class="studio-field">
              <span class="label-l">${L("Teks soal (prompt, dukung $LaTeX$ & #expr#)", "Prompt (supports $LaTeX$ & #expr#)")}</span>
              <textarea rows="3" .value=${current.prompt}
                @input=${(e: Event) => { current.prompt = (e.target as HTMLTextAreaElement).value; markDirty(); }}></textarea>
            </label>
            <div class="studio-preview-box body-m">${text(current.prompt || "")}</div>

            ${renderParamsAndLet(current, markDirty)}
            ${renderKindFields(current, nodes, figureGenerators, markDirty)}
            ${renderCommonMedia(current, figureGenerators, markDirty)}
            ${renderStepsEditor(current, nodes, markDirty)}
            ${renderHintsEditor(current, lesson, markDirty)}
          `}
        </section>

        ${renderPreviewAndTester(current, state, runPreview, runTestAnswer, redraw)}
      `}
    </div>
  </div>`;
}

function renderParamsAndLet(q: QuestionTemplate, markDirty: () => void): TemplateResult {
  const params = q.params ?? {};
  const lets = q.let ?? {};
  const paramEntries = Object.entries(params);
  const letEntries = Object.entries(lets);

  const setParam = (key: string, val: unknown) => {
    q.params = { ...(q.params ?? {}), [key]: val };
    markDirty();
  };
  const delParam = (key: string) => {
    if (!q.params) return;
    delete q.params[key];
    if (!Object.keys(q.params).length) delete q.params;
    markDirty();
  };
  const setLet = (key: string, val: unknown) => {
    q.let = { ...(q.let ?? {}), [key]: val };
    markDirty();
  };
  const delLet = (key: string) => {
    if (!q.let) return;
    delete q.let[key];
    if (!Object.keys(q.let).length) delete q.let;
    markDirty();
  };

  return html`<details class="studio-subcard" ?open=${paramEntries.length > 0 || letEntries.length > 0 || !!q.where}>
    <summary class="title-s">${L("Parameter & ekspresi (params, let, where, first)", "Parameters & expressions (params, let, where, first)")}</summary>
    <div class="studio-stack">
      <div class="studio-card-head">
        <span class="label-l">params (${paramEntries.length})</span>
        <md-text-button type="button" @click=${() => {
          const name = `p${paramEntries.length + 1}`;
          setParam(name, "2..9");
        }}>${icon("add", "icon")}${L("Tambah param", "Add param")}</md-text-button>
      </div>
      ${paramEntries.map(([k, v]) => {
        const mode = paramTypeOf(v);
        const displayVal = mode === "range" ? String(v)
          : mode === "expr" ? (v as { $expr: string }).$expr
          : mode === "fn" ? (v as { $fn: string }).$fn
          : JSON.stringify(v);
        return html`<div class="studio-param-row">
          <input class="mono" aria-label="param key" .value=${k} @change=${(e: Event) => {
            const nk = (e.target as HTMLInputElement).value.trim();
            if (!nk || nk === k || !q.params) return;
            const entries = Object.entries(q.params).map(([ek, ev]) => [ek === k ? nk : ek, ev]);
            q.params = Object.fromEntries(entries);
            markDirty();
          }} />
          <select aria-label="param type" .value=${mode} @change=${(e: Event) => {
            const m = (e.target as HTMLSelectElement).value;
            if (m === "range") setParam(k, "2..9");
            else if (m === "expr") setParam(k, { $expr: "x^2" });
            else if (m === "fn") setParam(k, { $fn: "sin" });
            else setParam(k, [1, 2, 3]);
          }}>
            <option value="range">a..b</option>
            <option value="json">JSON / Array</option>
            <option value="expr">$expr</option>
            <option value="fn">$fn</option>
          </select>
          <input class="mono" aria-label="param value" .value=${displayVal} @change=${(e: Event) => {
            const raw = (e.target as HTMLInputElement).value;
            if (mode === "range") setParam(k, raw);
            else if (mode === "expr") setParam(k, { $expr: raw });
            else if (mode === "fn") setParam(k, { $fn: raw });
            else {
              try { setParam(k, JSON.parse(raw)); } catch { setParam(k, raw); }
            }
          }} />
          <button type="button" class="studio-icon-btn danger-txt" aria-label=${L("Hapus param", "Delete param")} @click=${() => delParam(k)}>×</button>
        </div>`;
      })}

      <div class="studio-card-head">
        <span class="label-l">let (${letEntries.length})</span>
        <md-text-button type="button" @click=${() => setLet(`v${letEntries.length + 1}`, "a + b")}>${icon("add", "icon")}${L("Tambah let", "Add let")}</md-text-button>
      </div>
      ${letEntries.map(([k, v]) => html`<div class="studio-inline-row">
        <input class="mono" aria-label="let key" .value=${k} @change=${(e: Event) => {
          const nk = (e.target as HTMLInputElement).value.trim();
          if (!nk || nk === k || !q.let) return;
          q.let = Object.fromEntries(Object.entries(q.let).map(([ek, ev]) => [ek === k ? nk : ek, ev]));
          markDirty();
        }} />
        <input class="mono" aria-label="let expr" .value=${typeof v === "string" ? v : JSON.stringify(v)} @change=${(e: Event) => {
          const raw = (e.target as HTMLInputElement).value;
          if (raw.startsWith("{") || raw.startsWith("[")) {
            try { setLet(k, JSON.parse(raw)); return; } catch { /* treat as string */ }
          }
          setLet(k, raw);
        }} />
        <button type="button" class="studio-icon-btn danger-txt" aria-label=${L("Hapus let", "Delete let")} @click=${() => delLet(k)}>×</button>
      </div>`)}

      <div class="studio-grid-2">
        <label class="studio-field">
          <span class="label-l">where</span>
          <input class="mono" placeholder="a != b and gcd(a, b) == 1" .value=${q.where ?? ""}
            @input=${(e: Event) => { q.where = (e.target as HTMLInputElement).value || undefined; markDirty(); }} />
        </label>
        <label class="studio-field">
          <span class="label-l">first (JSON)</span>
          <input class="mono" placeholder='{"a": 2, "b": 3}' .value=${q.first ? JSON.stringify(q.first) : ""}
            @change=${(e: Event) => {
              const raw = (e.target as HTMLInputElement).value.trim();
              if (!raw) { delete q.first; markDirty(); return; }
              try { q.first = JSON.parse(raw) as Record<string, unknown>; markDirty(); } catch { say(L("JSON first tidak valid.", "Invalid first JSON.")); }
            }} />
        </label>
      </div>
    </div>
  </details>`;
}

function renderSideEditor(side: McSide, figureGenerators: GeneratorEntry[], onChange: (next: McSide) => void): TemplateResult {
  const genMode = isGen(side);
  return html`<div class="studio-side-edit">
    <select aria-label=${L("Tipe sisi", "Side type")} .value=${genMode ? "gen" : "text"} @change=${(e: Event) => {
      if ((e.target as HTMLSelectElement).value === "gen") {
        onChange({ $gen: figureGenerators[0]?.name ?? "", args: {} });
      } else {
        onChange("");
      }
    }}>
      <option value="text">${L("Teks/LaTeX", "Text/LaTeX")}</option>
      <option value="gen">$gen</option>
    </select>
    ${genMode ? html`
      <select .value=${side.$gen} @change=${(e: Event) => onChange({ ...side, $gen: (e.target as HTMLSelectElement).value })}>
        <option value="">—</option>
        ${figureGenerators.map((g) => html`<option value=${g.name}>${g.name}</option>`)}
      </select>
      <input class="mono" placeholder='{"args": ...}' .value=${JSON.stringify(side.args ?? {})}
        @change=${(e: Event) => {
          try { onChange({ $gen: side.$gen, args: JSON.parse((e.target as HTMLInputElement).value || "{}") }); } catch { /* ignore invalid */ }
        }} />
    ` : html`
      <input .value=${side} @input=${(e: Event) => onChange((e.target as HTMLInputElement).value)} />
    `}
  </div>`;
}

function renderKindFields(
  q: QuestionTemplate,
  nodes: CurriculumNode[],
  figureGenerators: GeneratorEntry[],
  markDirty: () => void,
): TemplateResult {
  const skillOptions = html`<option value="">${L("— Tanpa tag skill —", "— No skill tag —")}</option>
    ${nodes.map((n) => html`<option value=${n.id}>${n.id}</option>`)}`;

  switch (q.kind) {
    case "input": {
      const answers = Array.isArray(q.ans) ? q.ans : q.ans !== undefined ? [q.ans] : [""];
      const badEntries = Object.entries(q.bad ?? {});
      const work = q.work ?? {};
      return html`<div class="studio-subcard studio-stack">
        <div class="studio-card-head">
          <h3 class="title-s">${L("Jawaban ketik (input)", "Typed answer (input)")}</h3>
          <md-text-button type="button" @click=${() => {
            q.ans = [...answers, ""];
            markDirty();
          }}>${icon("add", "icon")}${L("Tambah kolom jawaban", "Add answer slot")}</md-text-button>
        </div>
        ${answers.map((a, i) => html`<div class="studio-inline-row">
          <span class="body-s muted">#${i + 1}</span>
          <input class="mono" aria-label="answer" .value=${a} @input=${(e: Event) => {
            const next = [...answers];
            next[i] = (e.target as HTMLInputElement).value;
            q.ans = next.length === 1 ? next[0] : next;
            markDirty();
          }} />
          ${answers.length > 1 ? html`<button type="button" class="studio-icon-btn danger-txt" @click=${() => {
            const next = answers.filter((_, j) => j !== i);
            q.ans = next.length === 1 ? next[0] : next;
            markDirty();
          }}>×</button>` : nothing}
        </div>`)}

        <div class="studio-grid-2">
          <label class="studio-field">
            <span class="label-l">${L("Bentuk jawaban (form)", "Answer form")}</span>
            <select .value=${q.form ?? ""} @change=${(e: Event) => { q.form = (e.target as HTMLSelectElement).value || undefined; markDirty(); }}>
              ${INPUT_FORMS.map((f) => html`<option value=${f}>${f || L("(bawaan)", "(default)")}</option>`)}
            </select>
          </label>
          <label class="studio-field">
            <span class="label-l">${L("Label kolom (labels, koma)", "Field labels (comma)")}</span>
            <input .value=${(q.labels ?? []).join(", ")} @input=${(e: Event) => {
              const arr = (e.target as HTMLInputElement).value.split(",").map((s) => s.trim()).filter(Boolean);
              q.labels = arr.length ? arr : undefined;
              markDirty();
            }} />
          </label>
        </div>

        <div class="studio-checks">
          <label class="studio-check"><input type="checkbox" .checked=${!!q.un} @change=${(e: Event) => { q.un = (e.target as HTMLInputElement).checked ? true : undefined; markDirty(); }} /><span>${L("Urutan bebas (un)", "Unordered answers (un)")}</span></label>
          <label class="studio-check"><input type="checkbox" .checked=${!!q.pos} @change=${(e: Event) => { q.pos = (e.target as HTMLInputElement).checked ? true : undefined; markDirty(); }} /><span>${L("Domain positif (pos)", "Positive domain (pos)")}</span></label>
        </div>

        <div class="studio-card-head">
          <span class="label-l">${L("Kesalahan umum (bad)", "Known mistakes (bad)")} (${badEntries.length})</span>
          <md-text-button type="button" @click=${() => {
            q.bad = { ...(q.bad ?? {}), [`wrong_${badEntries.length + 1}`]: ["", ""] };
            markDirty();
          }}>${icon("add", "icon")}${L("Tambah kesalahan", "Add mistake")}</md-text-button>
        </div>
        ${badEntries.map(([expr, val]) => {
          const [tag, msg] = normalizeBadEntry(val);
          return html`<div class="studio-bad-row">
            <input class="mono" placeholder="expr" .value=${expr} @change=${(e: Event) => {
              const ne = (e.target as HTMLInputElement).value;
              if (!ne || ne === expr || !q.bad) return;
              q.bad = Object.fromEntries(Object.entries(q.bad).map(([k, v]) => [k === expr ? ne : k, v]));
              markDirty();
            }} />
            <select aria-label="skill tag" .value=${tag} @change=${(e: Event) => {
              const nt = (e.target as HTMLSelectElement).value;
              q.bad = { ...(q.bad ?? {}), [expr]: msg ? [nt, msg] : nt };
              markDirty();
            }}>${skillOptions}</select>
            <input placeholder=${L("Pesan umpan balik", "Feedback message")} .value=${msg} @input=${(e: Event) => {
              const nm = (e.target as HTMLInputElement).value;
              q.bad = { ...(q.bad ?? {}), [expr]: nm ? [tag, nm] : tag };
              markDirty();
            }} />
            <button type="button" class="studio-icon-btn danger-txt" @click=${() => {
              if (!q.bad) return;
              delete q.bad[expr];
              if (!Object.keys(q.bad).length) delete q.bad;
              markDirty();
            }}>×</button>
          </div>`;
        })}

        <details class="studio-nested">
          <summary class="label-l">${L("Pemeriksa langkah kerja (work JSON)", "Working checker (work JSON)")}</summary>
          <textarea rows="4" class="mono" placeholder='{"vals":{"y&apos;":"2*x"},"solve":["x",["3"]]}' .value=${Object.keys(work).length ? JSON.stringify(work, null, 2) : ""}
            @change=${(e: Event) => {
              const raw = (e.target as HTMLTextAreaElement).value.trim();
              if (!raw) { delete q.work; markDirty(); return; }
              try { q.work = JSON.parse(raw); markDirty(); } catch { say(L("JSON work tidak valid.", "Invalid work JSON.")); }
            }}></textarea>
        </details>
      </div>`;
    }

    case "mc": {
      const wrongs = q.wrongs ?? [];
      return html`<div class="studio-subcard studio-stack">
        <h3 class="title-s">${L("Pilihan ganda (mc)", "Multiple choice (mc)")}</h3>
        <div class="studio-field">
          <span class="label-l">${L("Opsi benar (right)", "Correct option (right)")}</span>
          ${renderSideEditor(q.right ?? "", figureGenerators, (next) => { q.right = next; markDirty(); })}
        </div>
        <div class="studio-card-head">
          <span class="label-l">${L("Pengecoh (wrongs)", "Distractors (wrongs)")} (${wrongs.length})</span>
          <md-text-button type="button" @click=${() => { q.wrongs = [...wrongs, ""]; markDirty(); }}>${icon("add", "icon")}${L("Tambah pengecoh", "Add distractor")}</md-text-button>
        </div>
        ${wrongs.map((w, i) => {
          const nw = normalizeMcWrong(w);
          return html`<div class="studio-mc-row">
            ${renderSideEditor(nw.side, figureGenerators, (side) => {
              const copy = [...wrongs];
              copy[i] = packMcWrong(side, nw.tag, nw.msg);
              q.wrongs = copy;
              markDirty();
            })}
            <div class="studio-inline-row">
              <select aria-label="distractor tag" .value=${nw.tag} @change=${(e: Event) => {
                const copy = [...wrongs];
                copy[i] = packMcWrong(nw.side, (e.target as HTMLSelectElement).value, nw.msg);
                q.wrongs = copy;
                markDirty();
              }}>${skillOptions}</select>
              <input placeholder=${L("Pesan jika dipilih", "Message when picked")} .value=${nw.msg} @input=${(e: Event) => {
                const copy = [...wrongs];
                copy[i] = packMcWrong(nw.side, nw.tag, (e.target as HTMLInputElement).value);
                q.wrongs = copy;
                markDirty();
              }} />
              <button type="button" class="studio-icon-btn danger-txt" @click=${() => { q.wrongs = wrongs.filter((_, j) => j !== i); markDirty(); }}>×</button>
            </div>
          </div>`;
        })}
      </div>`;
    }

    case "tap": {
      const wrongMap: Record<string, BadEntry> = q.wrong && typeof q.wrong === "object" ? q.wrong : {};
      const wrongEntries = Object.entries(wrongMap);
      const rightStr = typeof q.right === "string" ? q.right : "";
      return html`<div class="studio-subcard studio-stack">
        <h3 class="title-s">${L("Ketuk bagian rumus (tap)", "Tap expression parts (tap)")}</h3>
        <label class="studio-field">
          <span class="label-l">${L("Ekspresi LaTeX dengan <<nama:...>>", "LaTeX expr with <<name:...>>")}</span>
          <textarea rows="2" class="mono" .value=${q.expr ?? ""} @input=${(e: Event) => { q.expr = (e.target as HTMLTextAreaElement).value; markDirty(); }}></textarea>
        </label>
        <label class="studio-field">
          <span class="label-l">${L("Nama bagian benar (right, pisahkan spasi)", "Target tap names (right, space-separated)")}</span>
          <input class="mono" .value=${rightStr} @input=${(e: Event) => {
            q.right = (e.target as HTMLInputElement).value.trim();
            markDirty();
          }} />
        </label>
        <div class="studio-card-head">
          <span class="label-l">${L("Umpan balik bagian salah (wrong)", "Wrong tap feedback (wrong)")}</span>
          <md-text-button type="button" @click=${() => { q.wrong = { ...wrongMap, part: ["", ""] }; markDirty(); }}>${icon("add", "icon")}${L("Tambah", "Add")}</md-text-button>
        </div>
        ${wrongEntries.map(([name, val]) => {
          const [tag, msg] = normalizeBadEntry(val);
          return html`<div class="studio-bad-row">
            <input class="mono" .value=${name} @change=${(e: Event) => {
              const nn = (e.target as HTMLInputElement).value.trim();
              if (!nn || nn === name) return;
              q.wrong = Object.fromEntries(Object.entries(wrongMap).map(([k, v]) => [k === name ? nn : k, v]));
              markDirty();
            }} />
            <select .value=${tag} @change=${(e: Event) => { q.wrong = { ...wrongMap, [name]: [(e.target as HTMLSelectElement).value, msg || null] }; markDirty(); }}>${skillOptions}</select>
            <input placeholder=${L("Pesan", "Message")} .value=${msg} @input=${(e: Event) => { q.wrong = { ...wrongMap, [name]: [tag, (e.target as HTMLInputElement).value || null] }; markDirty(); }} />
            <button type="button" class="studio-icon-btn danger-txt" @click=${() => { const next = { ...wrongMap }; delete next[name]; q.wrong = Object.keys(next).length ? next : undefined; markDirty(); }}>×</button>
          </div>`;
        })}
      </div>`;
    }

    case "flaw": {
      const lines = q.lines ?? [];
      return html`<div class="studio-subcard studio-stack">
        <div class="studio-card-head">
          <h3 class="title-s">${L("Temukan kesalahan (flaw)", "Find the flaw (flaw)")}</h3>
          <md-text-button type="button" @click=${() => { q.lines = [...lines, ""]; markDirty(); }}>${icon("add", "icon")}${L("Tambah baris", "Add line")}</md-text-button>
        </div>
        ${lines.map((ln, i) => html`<div class="studio-inline-row">
          <span class="body-s muted">[${i}]</span>
          <input .value=${ln} @input=${(e: Event) => { const c = [...lines]; c[i] = (e.target as HTMLInputElement).value; q.lines = c; markDirty(); }} />
          <button type="button" class="studio-icon-btn danger-txt" @click=${() => { q.lines = lines.filter((_, j) => j !== i); markDirty(); }}>×</button>
        </div>`)}
        <div class="studio-grid-2">
          <label class="studio-field">
            <span class="label-l">${L("Indeks baris salah (wrong, 0-based)", "Flawed line index (wrong, 0-based)")}</span>
            <input type="number" min="0" max=${Math.max(0, lines.length - 1)} .value=${String(typeof q.wrong === "number" ? q.wrong : 0)}
              @input=${(e: Event) => { q.wrong = Number((e.target as HTMLInputElement).value); markDirty(); }} />
          </label>
          <label class="studio-field">
            <span class="label-l">${L("Tag keterampilan (tag)", "Skill tag")}</span>
            <select .value=${q.tag ?? ""} @change=${(e: Event) => { q.tag = (e.target as HTMLSelectElement).value || undefined; markDirty(); }}>${skillOptions}</select>
          </label>
          <label class="studio-field span-2">
            <span class="label-l">${L("Perbaikan baris (fix)", "Corrected line (fix)")}</span>
            <input .value=${q.fix ?? ""} @input=${(e: Event) => { q.fix = (e.target as HTMLInputElement).value; markDirty(); }} />
          </label>
        </div>
      </div>`;
    }

    case "order": {
      const items = q.items ?? [];
      const extra = q.extra ?? [];
      return html`<div class="studio-subcard studio-stack">
        <div class="studio-card-head">
          <h3 class="title-s">${L("Urutkan langkah (order)", "Order items (order)")}</h3>
          <md-text-button type="button" @click=${() => { q.items = [...items, ""]; markDirty(); }}>${icon("add", "icon")}${L("Tambah item", "Add item")}</md-text-button>
        </div>
        ${items.map((it, i) => html`<div class="studio-inline-row">
          <span class="body-s muted">${i + 1}.</span>
          <input .value=${it} @input=${(e: Event) => { const c = [...items]; c[i] = (e.target as HTMLInputElement).value; q.items = c; markDirty(); }} />
          <button type="button" class="studio-icon-btn danger-txt" @click=${() => { q.items = items.filter((_, j) => j !== i); markDirty(); }}>×</button>
        </div>`)}
        <div class="studio-card-head">
          <span class="label-l">${L("Item pengecoh (extra)", "Extra distractors (extra)")}</span>
          <md-text-button type="button" @click=${() => { q.extra = [...extra, ""]; markDirty(); }}>${icon("add", "icon")}${L("Tambah pengecoh", "Add extra")}</md-text-button>
        </div>
        ${extra.map((it, i) => html`<div class="studio-inline-row">
          <input .value=${it} @input=${(e: Event) => { const c = [...extra]; c[i] = (e.target as HTMLInputElement).value; q.extra = c; markDirty(); }} />
          <button type="button" class="studio-icon-btn danger-txt" @click=${() => { q.extra = extra.filter((_, j) => j !== i); markDirty(); }}>×</button>
        </div>`)}
      </div>`;
    }

    case "match": {
      const pairs = q.pairs ?? [];
      const extra = q.extra ?? [];
      return html`<div class="studio-subcard studio-stack">
        <div class="studio-card-head">
          <h3 class="title-s">${L("Pasangkan (match)", "Match pairs (match)")}</h3>
          <md-text-button type="button" @click=${() => { q.pairs = [...pairs, ["", ""]]; markDirty(); }}>${icon("add", "icon")}${L("Tambah pasangan", "Add pair")}</md-text-button>
        </div>
        ${pairs.map(([l, r], i) => html`<div class="studio-inline-row">
          <input placeholder=${L("Kiri", "Left")} .value=${typeof l === "string" ? l : JSON.stringify(l)} @input=${(e: Event) => {
            const c = [...pairs]; c[i] = [(e.target as HTMLInputElement).value, r]; q.pairs = c; markDirty();
          }} />
          <span>↔</span>
          <input placeholder=${L("Kanan", "Right")} .value=${typeof r === "string" ? r : JSON.stringify(r)} @input=${(e: Event) => {
            const c = [...pairs]; c[i] = [l, (e.target as HTMLInputElement).value]; q.pairs = c; markDirty();
          }} />
          <button type="button" class="studio-icon-btn danger-txt" @click=${() => { q.pairs = pairs.filter((_, j) => j !== i); markDirty(); }}>×</button>
        </div>`)}
        <label class="studio-field">
          <span class="label-l">${L("Pengecoh kanan (extra, satu per baris)", "Extra right-side options (one per line)")}</span>
          <textarea rows="2" .value=${extra.join("\n")} @input=${(e: Event) => {
            const arr = (e.target as HTMLTextAreaElement).value.split("\n").map((s) => s.trim()).filter(Boolean);
            q.extra = arr.length ? arr : undefined;
            markDirty();
          }}></textarea>
        </label>
      </div>`;
    }

    case "signs": {
      const points = q.points ?? [];
      const rows = q.rows ?? [];
      return html`<div class="studio-subcard studio-stack">
        <h3 class="title-s">${L("Tabel tanda (signs)", "Sign chart (signs)")}</h3>
        <label class="studio-field">
          <span class="label-l">${L("Titik kritis (points, koma)", "Critical points (comma)")}</span>
          <input class="mono" placeholder="-2, 0, 3" .value=${points.join(", ")} @input=${(e: Event) => {
            q.points = (e.target as HTMLInputElement).value.split(",").map((s) => s.trim()).filter(Boolean);
            markDirty();
          }} />
        </label>
        <div class="studio-card-head">
          <span class="label-l">${L("Baris tanda (rows)", "Rows")}</span>
          <md-text-button type="button" @click=${() => { q.rows = [...rows, ["f'", "+-+", "00"]]; markDirty(); }}>${icon("add", "icon")}${L("Tambah baris", "Add row")}</md-text-button>
        </div>
        ${rows.map(([label, signsSpec, zerosSpec], i) => {
          const fmt = (spec: string | GenCall) => (typeof spec === "string" ? spec : JSON.stringify(spec));
          const parseSpec = (raw: string): string | GenCall => {
            const t = raw.trim();
            if (t.startsWith("{")) {
              try {
                const obj = JSON.parse(t);
                if (obj && typeof obj === "object" && "$gen" in obj) return obj as GenCall;
              } catch { /* keep raw string */ }
            }
            return raw;
          };
          return html`<div class="studio-bad-row">
            <input class="mono" placeholder="f'" .value=${label} @input=${(e: Event) => { const c = [...rows]; c[i] = [(e.target as HTMLInputElement).value, signsSpec, zerosSpec]; q.rows = c; markDirty(); }} />
            <input class="mono" placeholder="+-+" .value=${fmt(signsSpec)} @change=${(e: Event) => { const c = [...rows]; c[i] = [label, parseSpec((e.target as HTMLInputElement).value), zerosSpec]; q.rows = c; markDirty(); }} />
            <input class="mono" placeholder="0u" .value=${fmt(zerosSpec)} @change=${(e: Event) => { const c = [...rows]; c[i] = [label, signsSpec, parseSpec((e.target as HTMLInputElement).value)]; q.rows = c; markDirty(); }} />
            <button type="button" class="studio-icon-btn danger-txt" @click=${() => { q.rows = rows.filter((_, j) => j !== i); markDirty(); }}>×</button>
          </div>`;
        })}
      </div>`;
    }

    case "numline": {
      const sets = q.sets ?? [];
      return html`<div class="studio-subcard studio-stack">
        <h3 class="title-s">${L("Garis bilangan (numline)", "Number line (numline)")}</h3>
        <div class="studio-grid-2">
          <label class="studio-field"><span class="label-l">lo</span><input type="number" .value=${String(q.lo ?? -5)} @input=${(e: Event) => { q.lo = Number((e.target as HTMLInputElement).value); markDirty(); }} /></label>
          <label class="studio-field"><span class="label-l">hi</span><input type="number" .value=${String(q.hi ?? 5)} @input=${(e: Event) => { q.hi = Number((e.target as HTMLInputElement).value); markDirty(); }} /></label>
        </div>
        <div class="studio-card-head">
          <span class="label-l">${L("Interval (sets: from, to, kurung)", "Intervals (from, to, brackets)")}</span>
          <md-text-button type="button" @click=${() => { q.sets = [...sets, [-1, 2, "[]"]]; markDirty(); }}>${icon("add", "icon")}${L("Tambah interval", "Add interval")}</md-text-button>
        </div>
        ${sets.map(([from, to, br], i) => html`<div class="studio-bad-row">
          <input class="mono" placeholder="null / -2" .value=${from === null ? "" : String(from)} @input=${(e: Event) => {
            const v = (e.target as HTMLInputElement).value.trim();
            const parsed = !v || v === "null" ? null : Number.isNaN(Number(v)) ? v : Number(v);
            const c = [...sets]; c[i] = [parsed, to, br]; q.sets = c; markDirty();
          }} />
          <input class="mono" placeholder="null / 3" .value=${to === null ? "" : String(to)} @input=${(e: Event) => {
            const v = (e.target as HTMLInputElement).value.trim();
            const parsed = !v || v === "null" ? null : Number.isNaN(Number(v)) ? v : Number(v);
            const c = [...sets]; c[i] = [from, parsed, br]; q.sets = c; markDirty();
          }} />
          <select .value=${br} @change=${(e: Event) => { const c = [...sets]; c[i] = [from, to, (e.target as HTMLSelectElement).value]; q.sets = c; markDirty(); }}>
            ${["()", "[)", "(]", "[]"].map((b) => html`<option value=${b}>${b}</option>`)}
          </select>
          <button type="button" class="studio-icon-btn danger-txt" @click=${() => { q.sets = sets.filter((_, j) => j !== i); markDirty(); }}>×</button>
        </div>`)}
      </div>`;
    }

    case "graph": {
      const task = (q.task ?? { t: "point", x: 0, y: 0, tol: 0.3 }) as Record<string, unknown>;
      return html`<div class="studio-subcard studio-stack">
        <h3 class="title-s">${L("Tugas grafik (graph)", "Graph task (graph)")}</h3>
        <label class="studio-field">
          <span class="label-l">PlotSpec JSON (plot)</span>
          <textarea rows="5" class="mono" .value=${JSON.stringify(q.plot ?? { x: [-5, 5], y: [-5, 5], fns: [{ e: "x" }] }, null, 2)}
            @change=${(e: Event) => {
              try { q.plot = JSON.parse((e.target as HTMLTextAreaElement).value) as PlotSpec; markDirty(); }
              catch { say(L("JSON plot tidak valid.", "Invalid plot JSON.")); }
            }}></textarea>
        </label>
        <label class="studio-field">
          <span class="label-l">${L("Tipe tugas (task.t)", "Task type (task.t)")}</span>
          <select .value=${String(task.t ?? "point")} @change=${(e: Event) => {
            const t = (e.target as HTMLSelectElement).value;
            if (t === "point") q.task = { t: "point", x: 0, y: 0, tol: 0.3 };
            else if (t === "x") q.task = { t: "x", ok: [0], tol: 0.3 };
            else if (t === "slope") q.task = { t: "slope", at: 0, ok: 1, tol: 0.2 };
            else q.task = { t: "region", cuts: [0], ok: [1] };
            markDirty();
          }}>
            <option value="point">point</option><option value="x">x</option><option value="slope">slope</option><option value="region">region</option>
          </select>
        </label>
        <label class="studio-field">
          <span class="label-l">task JSON</span>
          <textarea rows="3" class="mono" .value=${JSON.stringify(task, null, 2)} @change=${(e: Event) => {
            try { q.task = JSON.parse((e.target as HTMLTextAreaElement).value) as Record<string, unknown>; markDirty(); }
            catch { say(L("JSON task tidak valid.", "Invalid task JSON.")); }
          }}></textarea>
        </label>
      </div>`;
    }
  }
}

function renderCommonMedia(q: QuestionTemplate, figureGenerators: GeneratorEntry[], markDirty: () => void): TemplateResult {
  const fig = q.fig;
  const figMode = !fig ? "none" : isGen(fig) ? "gen" : "svg";
  return html`<details class="studio-subcard" ?open=${!!fig || !!q.viz}>
    <summary class="title-s">${L("Gambar & plot soal (fig, viz)", "Question figure & plot (fig, viz)")}</summary>
    <div class="studio-stack">
      <div class="chips">
        ${([["none", L("Tanpa fig", "No fig")], ["svg", "SVG"], ["gen", "$gen"]] as const).map(([m, label]) => html`
          <button type="button" class="chip label-l" aria-pressed=${figMode === m} @click=${() => {
            if (m === "none") delete q.fig;
            else if (m === "svg") q.fig = typeof fig === "string" ? fig : "<svg viewBox=\"0 0 120 80\"></svg>";
            else q.fig = isGen(fig) ? fig : { $gen: figureGenerators[0]?.name ?? "", args: {} };
            markDirty();
          }}><span>${label}</span></button>`)}
      </div>
      ${figMode === "svg" ? html`
        <textarea rows="3" class="mono" .value=${typeof fig === "string" ? fig : ""}
          @input=${(e: Event) => { q.fig = (e.target as HTMLTextAreaElement).value as FigSpec; markDirty(); }}></textarea>
      ` : nothing}
      ${figMode === "gen" && isGen(fig) ? html`
        <div class="studio-grid-2">
          <select .value=${fig.$gen} @change=${(e: Event) => { q.fig = { $gen: (e.target as HTMLSelectElement).value, args: fig.args ?? {} }; markDirty(); }}>
            <option value="">—</option>
            ${figureGenerators.map((g) => html`<option value=${g.name}>${g.name}</option>`)}
          </select>
          <input class="mono" .value=${JSON.stringify(fig.args ?? {})} @change=${(e: Event) => {
            try { q.fig = { $gen: fig.$gen, args: JSON.parse((e.target as HTMLInputElement).value || "{}") }; markDirty(); }
            catch { say(L("JSON args tidak valid.", "Invalid args JSON.")); }
          }} />
        </div>
      ` : nothing}
      <label class="studio-field">
        <span class="label-l">viz (PlotSpec JSON)</span>
        <textarea rows="3" class="mono" placeholder='{"x":[-5,5],"y":[-5,5],"fns":[{"e":"x^2"}]}' .value=${q.viz ? JSON.stringify(q.viz, null, 2) : ""}
          @change=${(e: Event) => {
            const raw = (e.target as HTMLTextAreaElement).value.trim();
            if (!raw) { delete q.viz; markDirty(); return; }
            try { q.viz = JSON.parse(raw) as PlotSpec; markDirty(); } catch { say(L("JSON viz tidak valid.", "Invalid viz JSON.")); }
          }}></textarea>
      </label>
    </div>
  </details>`;
}

function renderStepsEditor(q: QuestionTemplate, nodes: CurriculumNode[], markDirty: () => void): TemplateResult {
  const steps = q.steps ?? [];
  const update = (idx: number, patch: Partial<StepSource>) => {
    const next = steps.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    q.steps = next;
    markDirty();
  };
  const move = (idx: number, delta: number) => {
    const t = idx + delta;
    if (t < 0 || t >= steps.length) return;
    const next = [...steps];
    const [item] = next.splice(idx, 1);
    next.splice(t, 0, item);
    q.steps = next;
    markDirty();
  };

  return html`<details class="studio-subcard" ?open=${steps.length > 0}>
    <summary class="title-s">${L("Langkah penyelesaian (steps)", "Step-by-step solution (steps)")} (${steps.length})</summary>
    <div class="studio-stack">
      ${steps.map((s, i) => html`<div class="studio-step-card">
        <div class="studio-card-head">
          <span class="label-l">${L(`Langkah ${i + 1}`, `Step ${i + 1}`)}</span>
          <div class="studio-q-mini-acts">
            <button type="button" ?disabled=${i === 0} @click=${() => move(i, -1)}>↑</button>
            <button type="button" ?disabled=${i === steps.length - 1} @click=${() => move(i, 1)}>↓</button>
            <button type="button" class="danger-txt" @click=${() => { q.steps = steps.filter((_, j) => j !== i); if (!q.steps.length) delete q.steps; markDirty(); }}>×</button>
          </div>
        </div>
        <div class="studio-grid-2">
          <label class="studio-field span-2"><span class="body-s muted">do (${L("apa yang dilakukan", "what is done")})</span>
            <input .value=${s.do} @input=${(e: Event) => update(i, { do: (e.target as HTMLInputElement).value })} /></label>
          <label class="studio-field"><span class="body-s muted">line (LaTeX)</span>
            <input class="mono" .value=${s.line ?? ""} @input=${(e: Event) => update(i, { line: (e.target as HTMLInputElement).value || undefined })} /></label>
          <label class="studio-field"><span class="body-s muted">skill</span>
            <select .value=${s.skill ?? ""} @change=${(e: Event) => update(i, { skill: (e.target as HTMLSelectElement).value || undefined })}>
              <option value="">${L("(milik soal ini)", "(this skill)")}</option>
              ${nodes.map((n) => html`<option value=${n.id}>${n.id}</option>`)}
            </select></label>
          <label class="studio-field"><span class="body-s muted">l (${L("ruas kiri", "left side")})</span>
            <input class="mono" .value=${s.l ?? ""} @input=${(e: Event) => update(i, { l: (e.target as HTMLInputElement).value || undefined })} /></label>
          <label class="studio-field"><span class="body-s muted">a (${L("nilai langkah", "step answer")})</span>
            <input class="mono" .value=${s.a ?? ""} @input=${(e: Event) => update(i, { a: (e.target as HTMLInputElement).value || undefined })} /></label>
          <label class="studio-field"><span class="body-s muted">boxes (${L("baris dengan [[isian]]", "line with [[blanks]]")})</span>
            <input class="mono" .value=${s.boxes ?? ""} @input=${(e: Event) => update(i, { boxes: (e.target as HTMLInputElement).value || undefined })} /></label>
          <label class="studio-field"><span class="body-s muted">ask (${L("pertanyaan pemandu", "guiding question")})</span>
            <input .value=${s.ask ?? ""} @input=${(e: Event) => update(i, { ask: (e.target as HTMLInputElement).value || undefined })} /></label>
          <label class="studio-field"><span class="body-s muted">why (${L("alasan / kenapa", "why")})</span>
            <input .value=${s.why ?? ""} @input=${(e: Event) => update(i, { why: (e.target as HTMLInputElement).value || undefined })} /></label>
        </div>
      </div>`)}
      <div class="studio-actions">
        <md-filled-tonal-button type="button" @click=${() => { q.steps = [...steps, { do: "", line: "" }]; markDirty(); }}>
          ${icon("add", "icon")}${L("Tambah langkah", "Add step")}
        </md-filled-tonal-button>
      </div>
    </div>
  </details>`;
}

function renderHintsEditor(q: QuestionTemplate, lesson: LessonSource | null, markDirty: () => void): TemplateResult {
  const hints = q.hints ?? [];
  const derived = derivedHints(q, lesson);
  const move = (i: number, d: number) => {
    const t = i + d;
    if (t < 0 || t >= hints.length) return;
    const c = [...hints];
    const [it] = c.splice(i, 1);
    c.splice(t, 0, it);
    q.hints = c;
    markDirty();
  };

  return html`<details class="studio-subcard" ?open=${hints.length > 0}>
    <summary class="title-s">${L("Urutan petunjuk (hints)", "Hint sequence (hints)")} (${hints.length})</summary>
    <div class="studio-stack">
      <div class="studio-derived-hints">
        <p class="body-s muted">${L("Pratinjau petunjuk bertingkat otomatis (Level 1–6):", "Derived progressive hints preview (Levels 1–6):")}</p>
        <ol class="body-s">
          ${derived.map((h) => html`<li><strong>${h.label}:</strong> ${text(h.body)}</li>`)}
        </ol>
      </div>
      <div class="studio-card-head">
        <span class="label-l">${L("Petunjuk eksplisit (hints[])", "Authored hints[]")}</span>
        <md-text-button type="button" @click=${() => { q.hints = [...hints, ""]; markDirty(); }}>${icon("add", "icon")}${L("Tambah petunjuk", "Add hint")}</md-text-button>
      </div>
      ${hints.map((h, i) => html`<div class="studio-inline-row">
        <span class="body-s muted">${i + 1}.</span>
        <input .value=${h} @input=${(e: Event) => { const c = [...hints]; c[i] = (e.target as HTMLInputElement).value; q.hints = c; markDirty(); }} />
        <button type="button" class="studio-icon-btn" ?disabled=${i === 0} @click=${() => move(i, -1)}>↑</button>
        <button type="button" class="studio-icon-btn" ?disabled=${i === hints.length - 1} @click=${() => move(i, 1)}>↓</button>
        <button type="button" class="studio-icon-btn danger-txt" @click=${() => { q.hints = hints.filter((_, j) => j !== i); if (!q.hints.length) delete q.hints; markDirty(); }}>×</button>
      </div>`)}
    </div>
  </details>`;
}

function renderVariantDetails(kind: QKind, v: Variant): TemplateResult {
  switch (kind) {
    case "input": {
      const iv = v as InputVariant;
      return html`<div class="studio-kv">
        <div><strong>${L("Kunci jawaban:", "Answer key:")}</strong> ${iv.a.map((a, i) => html`<span class="studio-chip-math">${iv.l?.[i] ? text(iv.l[i]) : nothing} ${tex(a)}</span>`)}</div>
        ${iv.bad?.length ? html`<div><strong>${L("Kesalahan dikenal:", "Known mistakes:")}</strong> ${iv.bad.map(([w, t, m]) => html`<span class="studio-pill">${tex(w)}${t ? ` [${t}]` : ""}${m ? ` · ${m}` : ""}</span> `)}</div>` : nothing}
      </div>`;
    }
    case "mc": {
      const cv = v as ChoiceVariant;
      return html`<ol class="studio-mc-preview">${cv.o.map((o, i) => html`
        <li class=${i === 0 ? "right" : ""}>
          <span class="studio-pill">${i === 0 ? L("Benar", "Right") : `#${i}`}</span>
          ${o.startsWith("<svg") ? html`<img class="studio-fig-img small" alt="option" src=${svgDataUrl(o)} />` : text(o)}
          ${cv.t?.[i] ? html`<code class="studio-code">${cv.t[i]}</code>` : nothing}
          ${cv.m?.[i] ? html`<span class="body-s muted">${cv.m[i]}</span>` : nothing}
        </li>`)}</ol>`;
    }
    case "tap": {
      const tv = v as TapVariant;
      return html`<div><div>${tex(tv.e, true)}</div><p class="body-s"><strong>ok:</strong> ${tv.ok.join(", ")}</p></div>`;
    }
    case "flaw": {
      const fv = v as FlawVariant;
      return html`<ol class="studio-mc-preview">${fv.lines.map((ln, i) => html`<li class=${i === fv.ok ? "warn" : ""}>[${i}] ${text(ln)}</li>`)}</ol>
        <p class="body-s"><strong>${L("Perbaikan:", "Fix:")}</strong> ${text(fv.fix)}</p>`;
    }
    case "order": {
      const ov = v as OrderVariant;
      return html`<ol>${ov.items.map((it) => html`<li>${text(it)}</li>`)}</ol>${ov.extra?.length ? html`<p class="body-s muted"><strong>extra:</strong> ${ov.extra.join(", ")}</p>` : nothing}`;
    }
    case "match": {
      const mv = v as MatchVariant;
      return html`<ul>${mv.l.map((l, i) => html`<li>${text(l)} ↔ ${text(mv.r[i] ?? "")}</li>`)}</ul>`;
    }
    case "signs": {
      const sv = v as SignsVariant;
      return html`<p class="body-s"><strong>x:</strong> ${sv.x.join(", ")}</p>
        <ul>${sv.rows.map((r) => html`<li><code>${r.l}</code>: signs=<code>${r.s}</code>, zeros=<code>${r.z}</code></li>`)}</ul>`;
    }
    case "numline": {
      const lv = v as LineVariant;
      return html`<p class="body-s">[${lv.lo}, ${lv.hi}] · ok = <code>${JSON.stringify(lv.ok)}</code></p>`;
    }
    case "graph": {
      const gv = v as GraphVariant;
      return html`<p class="body-s">task = <code>${JSON.stringify(gv.task)}</code></p>`;
    }
  }
}

function renderPreviewAndTester(
  q: QuestionTemplate,
  state: QuestionEditorState,
  runPreview: () => Promise<void>,
  runTestAnswer: (selfCheck: boolean) => Promise<void>,
  redraw: () => void,
): TemplateResult {
  const v = state.previewVariants[state.previewIdx];
  return html`<section class="studio-card studio-stack">
    <div class="studio-card-head">
      <h2 class="title-m">${L("Pratinjau variasi & uji jawaban", "Live variation preview & answer tester")}</h2>
      <div class="studio-actions">
        <label class="studio-inline-label body-s">
          ${L("Jumlah:", "Count:")}
          <input type="number" min="1" max="24" style="width:68px" .value=${String(state.previewCount)}
            @input=${(e: Event) => { state.previewCount = Math.max(1, Math.min(24, Number((e.target as HTMLInputElement).value) || 8)); }} />
        </label>
        <md-filled-tonal-button type="button" ?disabled=${state.previewBusy} @click=${runPreview}>
          ${icon("play", "icon")}${state.previewBusy ? L("Menghasilkan...", "Generating...") : L("Pratinjau variasi", "Preview variants")}
        </md-filled-tonal-button>
      </div>
    </div>

    ${state.previewError ? html`<p class="studio-alert error" role="alert">${state.previewError}</p>` : nothing}

    ${v ? html`
      <div class="studio-pager">
        <md-text-button type="button" ?disabled=${state.previewIdx <= 0} @click=${() => { state.previewIdx--; state.testResult = null; destroyQuestionPlot(state); redraw(); }}>
          ${icon("left", "icon")}${L("Sebelumnya", "Prev")}
        </md-text-button>
        <span class="label-l">${state.previewIdx + 1} / ${state.previewVariants.length}</span>
        <md-text-button type="button" ?disabled=${state.previewIdx >= state.previewVariants.length - 1} @click=${() => { state.previewIdx++; state.testResult = null; destroyQuestionPlot(state); redraw(); }}>
          ${L("Berikutnya", "Next")}${icon("right", "icon")}
        </md-text-button>
      </div>

      <div class="studio-preview-box studio-stack">
        <div class="body-l">${text(v.p)}</div>
        ${v.f ? html`<div class="studio-fig-wrap"><img class="studio-fig-img" alt=${L("Gambar soal", "Question figure")} src=${svgDataUrl(v.f)} /></div>` : nothing}
        ${v.g ? html`<div class="studio-viz-host" data-studio-q-plot></div>` : nothing}
        ${renderVariantDetails(q.kind, v)}
        ${v.st?.length ? html`<details open>
          <summary class="label-l">${L("Langkah tergenerasi", "Expanded steps")} (${v.st.length})</summary>
          <ol class="studio-steps-preview">${v.st.map((s) => html`<li>
            <div><strong>${text(s.d)}</strong> ${s.k ? html`<code class="studio-code">${s.k}</code>` : nothing}</div>
            ${s.x ? html`<div>${tex(s.x, true)}</div>` : nothing}
            ${s.w ? html`<p class="body-s muted">${text(s.w)}</p>` : nothing}
          </li>`)}</ol>
        </details>` : nothing}
      </div>

      <div class="studio-subcard studio-stack">
        <h3 class="title-s">${L("Uji pemeriksa jawaban & langkah kerja", "Interactive answer & working tester")}</h3>
        ${q.kind === "input" ? html`
          <div class="studio-grid-2">
            ${state.testTyped.map((val, i) => html`<label class="studio-field">
              <span class="body-s muted">${L(`Jawaban #${i + 1} (LaTeX)`, `Typed answer #${i + 1} (LaTeX)`)}</span>
              <input class="mono" .value=${val} @input=${(e: Event) => { state.testTyped[i] = (e.target as HTMLInputElement).value; }} />
            </label>`)}
          </div>
          <details class="studio-nested">
            <summary class="body-s">${L("Baris langkah kerja opsional (lines.ts)", "Optional worksheet lines (lines.ts)")}</summary>
            <div class="studio-stack">
              ${state.testLines.map((ln, i) => html`<div class="studio-inline-row">
                <input class="mono" placeholder="l (u)" .value=${ln.l} @input=${(e: Event) => { state.testLines[i].l = (e.target as HTMLInputElement).value; }} />
                <span>=</span>
                <input class="mono" placeholder="x (2x+1)" .value=${ln.x} @input=${(e: Event) => { state.testLines[i].x = (e.target as HTMLInputElement).value; }} />
                ${state.testLines.length > 1 ? html`<button type="button" class="studio-icon-btn danger-txt" @click=${() => { state.testLines.splice(i, 1); redraw(); }}>×</button>` : nothing}
              </div>`)}
              <md-text-button type="button" @click=${() => { state.testLines.push({ l: "", x: "" }); redraw(); }}>${icon("add", "icon")}${L("Tambah baris kerja", "Add line")}</md-text-button>
            </div>
          </details>
        ` : html`
          <label class="studio-field">
            <span class="body-s muted">${L(`Nilai uji JSON (${q.kind})`, `JSON test value (${q.kind})`)}</span>
            <input class="mono" placeholder=${sampleJsonHint(q.kind)} .value=${state.testJsonValue}
              @input=${(e: Event) => { state.testJsonValue = (e.target as HTMLInputElement).value; }} />
          </label>
        `}

        <div class="studio-actions">
          <md-filled-tonal-button type="button" ?disabled=${state.testBusy} @click=${() => runTestAnswer(false)}>
            ${icon("check", "icon")}${L("Uji jawaban", "Test answer")}
          </md-filled-tonal-button>
          <md-filled-button type="button" ?disabled=${state.testBusy} @click=${() => runTestAnswer(true)}>
            ${icon("fix", "icon")}${L("Periksa otomatis kunci & kesalahan", "Self-check all answers & mistakes")}
          </md-filled-button>
        </div>

        ${state.testError ? html`<p class="studio-alert error" role="alert">${state.testError}</p>` : nothing}
        ${state.testResult ? html`<div class="studio-test-out">
          ${state.testResult.verdict !== undefined ? html`<p class="body-m"><strong>Verdict:</strong> <code>${JSON.stringify(state.testResult.verdict)}</code></p>` : nothing}
          ${state.testResult.lineVerdict !== undefined ? html`<p class="body-m"><strong>LineVerdict:</strong> <code>${JSON.stringify(state.testResult.lineVerdict)}</code></p>` : nothing}
          ${state.testResult.checks?.length ? html`<ul class="studio-check-list">
            ${state.testResult.checks.map((c) => html`<li class=${c.ok ? "ok" : "bad"}>
              <span>${c.ok ? "✓" : "✗"} <strong>${c.label}</strong></span>
              <span class="body-s">${c.detail}</span>
            </li>`)}
          </ul>` : nothing}
        </div>` : nothing}
      </div>
    ` : html`<p class="body-m muted">${L("Klik \"Pratinjau variasi\" untuk menghasilkan contoh soal dari Python CLI dan mengujinya dengan pemeriksa TypeScript.", "Click \"Preview variants\" to generate sample variants from the Python CLI and test them with the real TypeScript checkers.")}</p>`}
  </section>`;
}
