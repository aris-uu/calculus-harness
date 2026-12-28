// Lesson authoring editor: idea, rule (KaTeX), worked example selector, trap, fig (static SVG or Python $gen), and live PlotSpec viz preview.
import { html, nothing, type TemplateResult } from "lit";
import type { PlotSpec } from "../data.ts";
import { L } from "../i18n.ts";
import { icon } from "../icon.ts";
import { say } from "../parts.ts";
import { mountPlot, type PlotView } from "../plot.ts";
import { tex, text } from "../tex.ts";
import {
  studioApi,
  svgDataUrl,
  type FigSpec,
  type GenCall,
  type GeneratorEntry,
  type LessonSource,
} from "./api.ts";

export interface LessonEditorState {
  owner: string;
  lesson: LessonSource | null;
  figMode: "none" | "svg" | "gen";
  figSvg: string;
  figGenName: string;
  figGenArgsText: string;
  vizText: string;
  vizError: string;
  previewSvg: string;
  previewError: string;
  previewBusy: boolean;
  saving: boolean;
  confirmDelete: boolean;
  mountedPlot?: PlotView;
  mountedVizKey?: string;
}

const isGenCall = (f: FigSpec | undefined): f is GenCall => typeof f === "object" && f !== null && "$gen" in f;

export function initLessonEditorState(owner: string, lesson: LessonSource | null): LessonEditorState {
  const fig = lesson?.fig;
  const figMode: LessonEditorState["figMode"] = !fig ? "none" : isGenCall(fig) ? "gen" : "svg";
  return {
    owner,
    lesson: lesson ? structuredClone(lesson) : null,
    figMode,
    figSvg: typeof fig === "string" ? fig : "",
    figGenName: isGenCall(fig) ? fig.$gen : "",
    figGenArgsText: isGenCall(fig) ? JSON.stringify(fig.args ?? {}, null, 2) : "{}",
    vizText: lesson?.viz ? JSON.stringify(lesson.viz, null, 2) : "",
    vizError: "",
    previewSvg: typeof fig === "string" && fig.trim().startsWith("<svg") ? fig : "",
    previewError: "",
    previewBusy: false,
    saving: false,
    confirmDelete: false,
  };
}

export function destroyLessonPlot(state: LessonEditorState): void {
  state.mountedPlot?.destroy();
  state.mountedPlot = undefined;
  state.mountedVizKey = undefined;
}

function buildLessonPayload(state: LessonEditorState): { lesson: LessonSource | null; error?: string } {
  if (!state.lesson) return { lesson: null };
  const out: LessonSource = {
    skill: state.owner,
    idea: state.lesson.idea ?? "",
    ex: Number.isInteger(Number(state.lesson.ex)) && Number(state.lesson.ex) >= 1 ? Number(state.lesson.ex) : 1,
    ...(state.lesson.rule?.trim() ? { rule: state.lesson.rule } : {}),
    ...(state.lesson.trap?.trim() ? { trap: state.lesson.trap } : {}),
  };

  if (state.figMode === "svg" && state.figSvg.trim()) {
    out.fig = state.figSvg.trim();
  } else if (state.figMode === "gen" && state.figGenName.trim()) {
    try {
      const args = state.figGenArgsText.trim() ? JSON.parse(state.figGenArgsText) : {};
      if (!args || typeof args !== "object" || Array.isArray(args)) {
        return { lesson: null, error: L("Argumen generator harus berupa objek JSON.", "Generator args must be a JSON object.") };
      }
      out.fig = { $gen: state.figGenName.trim(), args };
    } catch {
      return { lesson: null, error: L("JSON argumen generator tidak valid.", "Invalid generator args JSON.") };
    }
  }

  if (state.vizText.trim()) {
    try {
      const parsed = JSON.parse(state.vizText) as PlotSpec;
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.x) || !Array.isArray(parsed.y)) {
        return { lesson: null, error: L("PlotSpec harus memiliki array x dan y.", "PlotSpec must contain x and y arrays.") };
      }
      out.viz = parsed;
    } catch {
      return { lesson: null, error: L("JSON PlotSpec tidak valid.", "Invalid PlotSpec JSON.") };
    }
  }
  return { lesson: out };
}

export function syncLessonPlotPreview(root: HTMLElement, state: LessonEditorState): void {
  const host = root.querySelector<HTMLElement>("[data-studio-lesson-viz]");
  if (!host) {
    destroyLessonPlot(state);
    return;
  }
  const key = state.vizText.trim();
  if (key === state.mountedVizKey) return;
  destroyLessonPlot(state);
  state.mountedVizKey = key;
  if (!key) {
    host.replaceChildren();
    state.vizError = "";
    return;
  }
  try {
    const spec = JSON.parse(key) as PlotSpec;
    if (!Array.isArray(spec.x) || !Array.isArray(spec.y)) {
      state.vizError = L("PlotSpec memerlukan [x0, x1] dan [y0, y1].", "PlotSpec requires [x0, x1] and [y0, y1].");
      host.replaceChildren();
      return;
    }
    state.vizError = "";
    host.replaceChildren();
    state.mountedPlot = mountPlot(host, spec);
  } catch (e) {
    state.vizError = e instanceof Error ? e.message : L("Gagal merender PlotSpec.", "Failed to render PlotSpec.");
    host.replaceChildren();
  }
}

export function renderLessonEditor(opts: {
  state: LessonEditorState;
  questionCount: number;
  figureGenerators: GeneratorEntry[];
  redraw: () => void;
  onSaved: (lesson: LessonSource | null) => void;
}): TemplateResult {
  const { state, questionCount, figureGenerators, redraw, onSaved } = opts;

  if (!state.lesson) {
    return html`<div class="studio-card studio-empty">
      <p class="title-m">${L("Keterampilan ini belum memiliki pelajaran.", "This skill does not have a lesson yet.")}</p>
      <p class="body-m muted">${L("Buat pelajaran singkat berisi ide inti, rumus utama, contoh soal, dan jebakan umum.", "Create a short lesson with the core idea, rule, worked example, and common trap.")}</p>
      <md-filled-button @click=${() => {
        state.lesson = { skill: state.owner, idea: "", ex: 1 };
        redraw();
      }}>${icon("add", "icon")}${L("Buat pelajaran", "Create lesson")}</md-filled-button>
    </div>`;
  }

  const lesson = state.lesson;
  const selectedGen = figureGenerators.find((g) => g.name === state.figGenName);

  const handleSave = async (e: Event) => {
    e.preventDefault();
    const { lesson: payload, error } = buildLessonPayload(state);
    if (error || !payload) {
      say(error ?? L("Data pelajaran tidak valid.", "Invalid lesson data."));
      return;
    }
    state.saving = true;
    redraw();
    try {
      await studioApi.putSkill(state.owner, { lesson: payload });
      state.lesson = payload;
      onSaved(payload);
      say(L("Pelajaran disimpan.", "Lesson saved."));
    } catch (err) {
      say(err instanceof Error ? err.message : L("Gagal menyimpan pelajaran.", "Failed to save lesson."));
    } finally {
      state.saving = false;
      redraw();
    }
  };

  const handleDelete = async () => {
    state.saving = true;
    redraw();
    try {
      await studioApi.putSkill(state.owner, { lesson: null, deleteLesson: true });
      destroyLessonPlot(state);
      state.lesson = null;
      state.confirmDelete = false;
      onSaved(null);
      say(L("Pelajaran dihapus.", "Lesson deleted."));
    } catch (err) {
      say(err instanceof Error ? err.message : L("Gagal menghapus pelajaran.", "Failed to delete lesson."));
    } finally {
      state.saving = false;
      redraw();
    }
  };

  const handlePreview = async () => {
    const { lesson: payload, error } = buildLessonPayload(state);
    if (error || !payload) {
      state.previewError = error ?? L("Data pelajaran tidak valid.", "Invalid lesson data.");
      redraw();
      return;
    }
    state.previewBusy = true;
    state.previewError = "";
    redraw();
    try {
      const res = await studioApi.preview({ owner: state.owner, lesson: payload });
      if (!res.ok) {
        state.previewError = (res.errors ?? []).map((e) => (typeof e === "string" ? e : e.message)).join("; ") || L("Pratinjau gagal.", "Preview failed.");
      } else {
        state.previewSvg = res.lesson?.f ?? "";
      }
    } catch (err) {
      state.previewError = err instanceof Error ? err.message : L("Pratinjau gagal.", "Preview failed.");
    } finally {
      state.previewBusy = false;
      redraw();
    }
  };

  const exOptions = Array.from({ length: Math.max(questionCount, 1) }, (_, i) => i + 1);

  return html`<form class="studio-stack" @submit=${handleSave}>
    <div class="studio-split">
      <div class="studio-card studio-form">
        <h2 class="title-m">${L("Isi pelajaran", "Lesson content")}</h2>
        <label class="studio-field">
          <span class="label-l">${L("Ide utama (idea, dukung $LaTeX$)", "Core idea (supports $LaTeX$)")}</span>
          <textarea rows="4" required .value=${lesson.idea}
            @input=${(e: Event) => { lesson.idea = (e.target as HTMLTextAreaElement).value; redraw(); }}></textarea>
        </label>

        <label class="studio-field">
          <span class="label-l">${L("Rumus / aturan (rule, LaTeX)", "Rule / formula (LaTeX)")}</span>
          <textarea rows="2" class="mono" .value=${lesson.rule ?? ""}
            @input=${(e: Event) => { lesson.rule = (e.target as HTMLTextAreaElement).value; redraw(); }}></textarea>
        </label>

        <div class="studio-grid-2">
          <label class="studio-field">
            <span class="label-l">${L("Contoh soal (ex)", "Worked example question (ex)")}</span>
            <select .value=${String(lesson.ex ?? "")} @change=${(e: Event) => {
              const v = (e.target as HTMLSelectElement).value;
              lesson.ex = v ? Number(v) : undefined;
              redraw();
            }}>
              <option value="">${L("— Tidak dipilih —", "— None —")}</option>
              ${exOptions.map((n) => html`<option value=${String(n)}>${L(`Soal #${n}`, `Question #${n}`)}</option>`)}
            </select>
          </label>
        </div>

        <label class="studio-field">
          <span class="label-l">${L("Jebakan umum (trap)", "Common trap")}</span>
          <textarea rows="2" .value=${lesson.trap ?? ""}
            @input=${(e: Event) => { lesson.trap = (e.target as HTMLTextAreaElement).value; redraw(); }}></textarea>
        </label>

        <div class="studio-subcard studio-stack">
          <div class="studio-card-head">
            <h3 class="title-s">${L("Gambar (fig)", "Figure (fig)")}</h3>
            <div class="chips">
              ${([["none", L("Tidak ada", "None")], ["svg", "SVG"], ["gen", L("Generator Python", "Python generator")]] as const).map(([m, label]) => html`
                <button type="button" class="chip label-l" aria-pressed=${state.figMode === m}
                  @click=${() => { state.figMode = m; redraw(); }}><span>${label}</span></button>`)}
            </div>
          </div>
          ${state.figMode === "svg" ? html`
            <label class="studio-field">
              <span class="label-l">${L("Markup SVG statis", "Static SVG markup")}</span>
              <textarea rows="4" class="mono" .value=${state.figSvg}
                @input=${(e: Event) => {
                  state.figSvg = (e.target as HTMLTextAreaElement).value;
                  state.previewSvg = state.figSvg.trim().startsWith("<svg") ? state.figSvg : "";
                  redraw();
                }}></textarea>
            </label>
          ` : nothing}
          ${state.figMode === "gen" ? html`
            <label class="studio-field">
              <span class="label-l">${L("Pilih generator gambar", "Figure generator")}</span>
              <select .value=${state.figGenName} @change=${(e: Event) => { state.figGenName = (e.target as HTMLSelectElement).value; redraw(); }}>
                <option value="">${L("— Pilih generator —", "— Pick generator —")}</option>
                ${figureGenerators.map((g) => html`<option value=${g.name}>${g.name}</option>`)}
              </select>
            </label>
            ${selectedGen ? html`<p class="body-s muted">${selectedGen.doc || selectedGen.name}</p>` : nothing}
            <label class="studio-field">
              <span class="label-l">${L("Argumen JSON (args)", "JSON arguments (args)")}</span>
              <textarea rows="4" class="mono" .value=${state.figGenArgsText}
                @input=${(e: Event) => { state.figGenArgsText = (e.target as HTMLTextAreaElement).value; }}></textarea>
            </label>
            <div class="studio-actions">
              <md-filled-tonal-button type="button" ?disabled=${state.previewBusy} @click=${handlePreview}>
                ${icon("eye", "icon")}${state.previewBusy ? L("Memuat...", "Loading...") : L("Pratinjau gambar", "Preview figure")}
              </md-filled-tonal-button>
            </div>
          ` : nothing}
        </div>

        <div class="studio-subcard studio-stack">
          <div class="studio-card-head">
            <h3 class="title-s">${L("Plot interaktif (viz / PlotSpec JSON)", "Interactive plot (viz / PlotSpec JSON)")}</h3>
            <md-text-button type="button" @click=${() => {
              state.vizText = JSON.stringify({ x: [-5, 5], y: [-5, 5], fns: [{ e: "x^2" }] }, null, 2);
              redraw();
            }}>${L("Isi contoh", "Insert sample")}</md-text-button>
          </div>
          <textarea rows="6" class="mono" placeholder='{"x":[-5,5],"y":[-5,5],"fns":[{"e":"x^2"}]}' .value=${state.vizText}
            @input=${(e: Event) => { state.vizText = (e.target as HTMLTextAreaElement).value; redraw(); }}></textarea>
          ${state.vizError ? html`<p class="studio-alert error" role="alert">${state.vizError}</p>` : nothing}
        </div>

        <div class="studio-actions">
          ${state.confirmDelete ? html`
            <md-filled-tonal-button type="button" class="danger-btn" ?disabled=${state.saving} @click=${handleDelete}>${L("Konfirmasi hapus pelajaran", "Confirm delete lesson")}</md-filled-tonal-button>
            <md-text-button type="button" @click=${() => { state.confirmDelete = false; redraw(); }}>${L("Batal", "Cancel")}</md-text-button>
          ` : html`
            <md-text-button type="button" class="danger-txt" @click=${() => { state.confirmDelete = true; redraw(); }}>${icon("trash", "icon")}${L("Hapus pelajaran", "Delete lesson")}</md-text-button>
          `}
          <span class="sp"></span>
          <md-filled-button type="submit" ?disabled=${state.saving}>${L("Simpan pelajaran", "Save lesson")}</md-filled-button>
        </div>
      </div>

      <aside class="studio-card studio-preview">
        <h2 class="title-m">${L("Pratinjau langsung", "Live preview")}</h2>
        <div class="studio-preview-box">
          <p class="body-l">${lesson.idea ? text(lesson.idea) : html`<span class="muted">${L("(Ide utama belum diisi)", "(Core idea is empty)")}</span>`}</p>
        </div>
        ${lesson.rule?.trim() ? html`
          <div class="studio-rule-box">${tex(lesson.rule, true)}</div>
        ` : nothing}
        ${lesson.trap?.trim() ? html`
          <div class="studio-alert warn"><strong>${L("Jebakan umum:", "Common trap:")}</strong> ${text(lesson.trap)}</div>
        ` : nothing}
        ${state.previewError ? html`<p class="studio-alert error" role="alert">${state.previewError}</p>` : nothing}
        ${state.previewSvg ? html`
          <div class="studio-fig-wrap">
            <img class="studio-fig-img" alt=${L("Pratinjau gambar pelajaran", "Lesson figure preview")} src=${svgDataUrl(state.previewSvg)} />
          </div>
        ` : nothing}
        <div class="studio-viz-host" data-studio-lesson-viz></div>
      </aside>
    </div>
  </form>`;
}
