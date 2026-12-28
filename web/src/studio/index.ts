// Dev-only Local Content Studio shell: routes between Curriculum, Skill Editor (Concept/Lesson/Questions), Validation & Release, and Generators catalog.
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/tabs/primary-tab.js";
import "@material/web/tabs/tabs.js";
import { html, nothing, render, type TemplateResult } from "lit";
import { L } from "../i18n.ts";
import { icon } from "../icon.ts";
import { top } from "../parts.ts";
import {
  studioApi,
  type CurriculumDoc,
  type GeneratorEntry,
  type GeneratorsResponse,
  type SkillBundle,
  type StudioStatus,
} from "./api.ts";
import {
  initCurriculumState,
  initSkillMetaState,
  renderCurriculumView,
  renderSkillMetaEditor,
  type CurriculumState,
  type SkillMetaState,
} from "./curriculum.ts";
import {
  destroyLessonPlot,
  initLessonEditorState,
  renderLessonEditor,
  syncLessonPlotPreview,
  type LessonEditorState,
} from "./lesson.ts";
import {
  destroyQuestionPlot,
  initQuestionEditorState,
  renderQuestionEditor,
  syncQuestionPlotPreview,
  type QuestionEditorState,
} from "./question.ts";
import { initReleaseState, loadGitDiff, renderReleaseView, type ReleaseState } from "./release.ts";
import "./studio.css";

type TopRoute = "curriculum" | "skill" | "release" | "generators";
type SkillTab = "konsep" | "pelajaran" | "soal";

function parseArg(arg: string): { route: TopRoute; skillId?: string; skillTab: SkillTab } {
  const parts = arg.split("/").filter(Boolean);
  if (parts[0] === "rilis") return { route: "release", skillTab: "konsep" };
  if (parts[0] === "generator") return { route: "generators", skillTab: "konsep" };
  if (parts[0] === "skill" && parts[1]) {
    const t = parts[2];
    const skillTab: SkillTab = t === "pelajaran" || t === "soal" ? t : "konsep";
    return { route: "skill", skillId: parts[1], skillTab };
  }
  return { route: "curriculum", skillTab: "konsep" };
}

function formatParams(params: GeneratorEntry["params"]): string {
  if (!Array.isArray(params) || !params.length) return "()";
  return `(${params.map((p) => {
    if (typeof p === "string") return p;
    const def = p.default !== undefined ? ` = ${JSON.stringify(p.default)}` : "";
    const ann = p.annotation ? `: ${p.annotation}` : "";
    return `${p.name}${ann}${def}`;
  }).join(", ")})`;
}

export async function show(root: HTMLElement, arg: string): Promise<() => void> {
  let alive = true;
  const parsed = parseArg(arg);
  let status: StudioStatus | null = null;
  let cur: CurriculumDoc | null = null;
  let generators: GeneratorsResponse | null = null;
  let generatorsError = "";
  let genSearch = "";
  let loadError = "";

  let curState: CurriculumState = initCurriculumState(null);
  let releaseState: ReleaseState = initReleaseState();
  let skillBundle: SkillBundle | null = null;
  let skillError = "";
  let skillTab: SkillTab = parsed.skillTab;
  let metaState: SkillMetaState | null = null;
  let lessonState: LessonEditorState | null = null;
  let questionState: QuestionEditorState | null = null;

  const cleanupPlots = () => {
    if (lessonState) destroyLessonPlot(lessonState);
    if (questionState) destroyQuestionPlot(questionState);
  };

  const draw = () => {
    if (!alive) return;
    render(view(), root);
    if (lessonState && parsed.route === "skill" && skillTab === "pelajaran") {
      syncLessonPlotPreview(root, lessonState);
    }
    if (questionState && parsed.route === "skill" && skillTab === "soal") {
      syncQuestionPlotPreview(root, questionState);
    }
  };

  const reloadStatus = async () => {
    try {
      status = await studioApi.status();
    } catch (e) {
      loadError = e instanceof Error ? e.message : L("API Studio tidak tersedia.", "Studio API is unavailable.");
    }
  };

  const reloadCurriculum = async () => {
    await reloadStatus();
    if (!status?.hasCurriculum) {
      cur = null;
      return;
    }
    cur = await studioApi.getCurriculum();
    if (parsed.route === "skill" && parsed.skillId) {
      metaState = initSkillMetaState(cur, parsed.skillId);
    }
  };

  const loadGenerators = async () => {
    if (generators || !status?.hasCli) return;
    try {
      generators = await studioApi.generators();
      generatorsError = "";
    } catch (e) {
      generatorsError = e instanceof Error ? e.message : L("Gagal memuat daftar generator.", "Failed to load generators.");
    }
  };

  const loadSkill = async (id: string) => {
    skillError = "";
    try {
      skillBundle = await studioApi.getSkill(id);
      if (cur) metaState = initSkillMetaState(cur, id);
      lessonState = initLessonEditorState(id, skillBundle.lesson);
      questionState = initQuestionEditorState(id, skillBundle.questions.questions);
      if (skillBundle.kind !== "skill" && skillTab === "pelajaran") skillTab = "konsep";
    } catch (e) {
      skillError = e instanceof Error ? e.message : L("Gagal memuat data keterampilan.", "Failed to load skill data.");
    }
  };

  const renderGeneratorsCatalog = (): TemplateResult => {
    const q = genSearch.trim().toLowerCase();
    const filter = (list: GeneratorEntry[]) =>
      list.filter((g) => !q || g.name.toLowerCase().includes(q) || (g.doc ?? "").toLowerCase().includes(q));
    const figs = filter(generators?.figures ?? []);
    const helpers = filter(generators?.helpers ?? []);

    return html`<div class="studio-page studio-stack">
      <div class="studio-toolbar">
        <div class="studio-search">
          ${icon("search")}
          <input type="search" .value=${genSearch} placeholder=${L("Cari generator gambar atau helper...", "Search figure or helper generators...")}
            @input=${(e: Event) => { genSearch = (e.target as HTMLInputElement).value; draw(); }} />
        </div>
        <md-filled-tonal-button @click=${async () => { generators = null; await loadGenerators(); draw(); }}>
          ${icon("refresh", "icon")}${L("Muat ulang", "Reload")}
        </md-filled-tonal-button>
      </div>
      ${!status?.hasCli ? html`<p class="studio-alert warn">${L("content/studio_cli.py belum ditemukan di repositori ini.", "content/studio_cli.py was not found in this repository yet.")}</p>` : nothing}
      ${generatorsError ? html`<p class="studio-alert error" role="alert">${generatorsError}</p>` : nothing}
      ${generators ? html`
        <section class="studio-stack">
          <h2 class="sec">${L("Generator gambar (figures)", "Figure generators")} <span class="aside">${figs.length}</span></h2>
          <div class="studio-gen-grid">
            ${figs.map((g) => html`<article class="studio-card">
              <h3 class="title-m mono">${g.name}</h3>
              <p class="body-s mono muted">${formatParams(g.params)}</p>
              <p class="body-m">${g.doc || "—"}</p>
            </article>`)}
          </div>
        </section>
        <section class="studio-stack">
          <h2 class="sec">${L("Helper matematika (helpers)", "Math helpers")} <span class="aside">${helpers.length}</span></h2>
          <div class="studio-gen-grid">
            ${helpers.map((g) => html`<article class="studio-card">
              <h3 class="title-m mono">${g.name}</h3>
              <p class="body-s mono muted">${formatParams(g.params)}</p>
              <p class="body-m">${g.doc || "—"}</p>
            </article>`)}
          </div>
        </section>
      ` : nothing}
    </div>`;
  };

  const renderSkillEditor = (): TemplateResult => {
    const id = parsed.skillId!;
    if (skillError) {
      return html`<div class="studio-page"><p class="studio-alert error" role="alert">${skillError}</p></div>`;
    }
    if (!skillBundle || !cur || !metaState || !lessonState || !questionState) {
      return html`<div class="studio-page"><p class="body-m muted">${L("Memuat...", "Loading...")}</p></div>`;
    }
    const isSkill = skillBundle.kind === "skill";
    const nodeKind = metaState.node?.kind;
    const isAtomic = nodeKind === "skill" && !!metaState.node?.auto?.group;
    const tabs: { id: SkillTab; label: string }[] = [
      { id: "konsep", label: L("Metadata", "Metadata") },
      ...(isSkill ? [{ id: "pelajaran" as SkillTab, label: L("Pelajaran", "Lesson") }] : []),
      { id: "soal", label: `${L("Soal", "Questions")} (${questionState.questions.length})` },
    ];
    const activeIdx = Math.max(0, tabs.findIndex((t) => t.id === skillTab));

    return html`<div class="studio-page studio-stack">
      <div class="studio-skill-head">
        <div class="studio-actions">
          <md-text-button @click=${() => { location.hash = "#/studio"; }}>${icon("back", "icon")}${L("Semua kurikulum", "All curriculum")}</md-text-button>
          ${isSkill && nodeKind
            ? html`<span class="studio-pill ${nodeKind}">${nodeKind === "skill" ? L("Keterampilan", "Skill") : L("Konsep", "Concept")}</span>`
            : html`<span class="studio-badge">${skillBundle.kind}</span>`}
          ${isAtomic ? html`<span class="studio-pill atomic">${L("Atomik", "Atomic")}</span>` : nothing}
          <h2 class="title-l mono">${id}</h2>
        </div>
        <div class="studio-actions">
          <md-filled-tonal-button @click=${() => {
            releaseState.buildSkillId = id;
            location.hash = "#/studio/rilis";
          }}>${icon("repair", "icon")}${L("Rilis / Bangun", "Build / Release")}</md-filled-tonal-button>
        </div>
      </div>

      <md-tabs class="studio-subtabs" aria-label=${L("Bagian editor keterampilan", "Skill editor tabs")} .activeTabIndex=${activeIdx}
        @change=${(e: Event) => {
          const i = (e.target as unknown as { activeTabIndex: number }).activeTabIndex;
          const next = tabs[i]?.id;
          if (next && next !== skillTab) {
            cleanupPlots();
            skillTab = next;
            history.replaceState(history.state, "", `#/studio/skill/${id}/${next}`);
            draw();
          }
        }}>
        ${tabs.map((t) => html`<md-primary-tab ?active=${t.id === skillTab}>${t.label}</md-primary-tab>`)}
      </md-tabs>

      ${skillTab === "konsep" ? renderSkillMetaEditor({
        cur,
        state: metaState,
        redraw: draw,
        reload: async () => { await reloadCurriculum(); draw(); },
      }) : nothing}

      ${skillTab === "pelajaran" && isSkill ? renderLessonEditor({
        state: lessonState,
        questionCount: questionState.questions.length,
        figureGenerators: generators?.figures ?? [],
        redraw: draw,
        onSaved: (nextLesson) => {
          if (skillBundle) skillBundle.lesson = nextLesson;
          void reloadStatus().then(draw);
        },
      }) : nothing}

      ${skillTab === "soal" ? renderQuestionEditor({
        state: questionState,
        nodes: cur.nodes,
        lesson: lessonState.lesson,
        figureGenerators: generators?.figures ?? [],
        redraw: draw,
        onSaved: (nextQuestions) => {
          if (skillBundle) skillBundle.questions = { owner: id, questions: nextQuestions };
          void reloadStatus().then(draw);
        },
      }) : nothing}
    </div>`;
  };

  const view = (): TemplateResult => {
    const topIdx = parsed.route === "release" ? 1 : parsed.route === "generators" ? 2 : 0;
    const branchBadge = status?.gitBranch
      ? html`<span class="studio-pill" title=${L("Cabang git aktif", "Active git branch")}>${status.gitBranch}${status.changedFiles.length ? ` · ${status.changedFiles.length}` : ""}</span>`
      : nothing;

    return html`<div class="studio">
      ${top({ cls: "studio-bar", back: "#/setelan", title: L("Studio konten", "Content studio"), end: branchBadge })}
      <md-tabs class="studio-tabs" aria-label=${L("Navigasi Studio Konten", "Content Studio navigation")} .activeTabIndex=${topIdx}
        @change=${(e: Event) => {
          const i = (e.target as unknown as { activeTabIndex: number }).activeTabIndex;
          const hashes = ["#/studio", "#/studio/rilis", "#/studio/generator"];
          const target = hashes[i];
          if (target && location.hash !== target) location.hash = target;
        }}>
        <md-primary-tab ?active=${topIdx === 0}>${L("Kurikulum", "Curriculum")}</md-primary-tab>
        <md-primary-tab ?active=${topIdx === 1}>${L("Validasi & Rilis", "Validate & Release")}</md-primary-tab>
        <md-primary-tab ?active=${topIdx === 2}>${L("Generator", "Generators")}</md-primary-tab>
      </md-tabs>

      ${loadError ? html`<div class="studio-page"><p class="studio-alert error" role="alert">${loadError}</p></div>` : nothing}

      ${!loadError && status && !status.hasCurriculum && (parsed.route === "curriculum" || parsed.route === "skill") ? html`
        <div class="studio-page">
          <div class="studio-card studio-empty">
            <h2 class="title-m">${L("content/curriculum.json belum ditemukan", "content/curriculum.json not found")}</h2>
            <p class="body-m muted">${L("Studio konten membaca berkas JSON sumber di bawah direktori content/. Pastikan migrasi konten JSON sudah digabungkan.", "Content Studio reads source JSON files under content/. Make sure the JSON curriculum migration is present.")}</p>
          </div>
        </div>
      ` : nothing}

      ${parsed.route === "curriculum" && cur && status ? renderCurriculumView({
        cur,
        status,
        state: curState,
        redraw: draw,
        reload: async () => { await reloadCurriculum(); draw(); },
      }) : nothing}

      ${parsed.route === "skill" && cur ? renderSkillEditor() : nothing}

      ${parsed.route === "release" ? renderReleaseView({
        state: releaseState,
        cur,
        redraw: draw,
        reloadStatus: async () => { await reloadStatus(); draw(); },
      }) : nothing}

      ${parsed.route === "generators" ? renderGeneratorsCatalog() : nothing}
    </div>`;
  };

  draw();
  await reloadCurriculum();
  curState = initCurriculumState(cur);
  if (parsed.route === "skill" && parsed.skillId) {
    await Promise.all([loadSkill(parsed.skillId), loadGenerators()]);
  } else if (parsed.route === "generators") {
    await loadGenerators();
  } else if (parsed.route === "release") {
    void loadGitDiff(releaseState, draw);
  }
  draw();

  return () => {
    alive = false;
    cleanupPlots();
  };
}
