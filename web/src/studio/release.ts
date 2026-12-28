// Validation dashboard, Git diff & scoped content/ commit, and build/test/release runner.
import { html, nothing, type TemplateResult } from "lit";
import { L } from "../i18n.ts";
import { icon } from "../icon.ts";
import { say } from "../parts.ts";
import {
  studioApi,
  type BuildResponse,
  type CurriculumDoc,
  type GitDiffResponse,
  type ValidateResponse,
} from "./api.ts";

export interface ReleaseState {
  validating: boolean;
  validation: ValidateResponse | null;
  validationError: string;
  diffLoading: boolean;
  diff: GitDiffResponse | null;
  diffError: string;
  commitMsg: string;
  committing: boolean;
  commitResult: string;
  commitError: string;
  buildSkillId: string;
  runTests: boolean;
  runWebBuild: boolean;
  building: boolean;
  buildResult: BuildResponse | null;
  buildError: string;
}

export function initReleaseState(): ReleaseState {
  return {
    validating: false,
    validation: null,
    validationError: "",
    diffLoading: false,
    diff: null,
    diffError: "",
    commitMsg: "",
    committing: false,
    commitResult: "",
    commitError: "",
    buildSkillId: "",
    runTests: true,
    runWebBuild: false,
    building: false,
    buildResult: null,
    buildError: "",
  };
}

export async function loadGitDiff(state: ReleaseState, redraw: () => void): Promise<void> {
  state.diffLoading = true;
  state.diffError = "";
  redraw();
  try {
    state.diff = await studioApi.gitDiff();
  } catch (e) {
    state.diffError = e instanceof Error ? e.message : L("Gagal memuat git diff.", "Failed to load git diff.");
  } finally {
    state.diffLoading = false;
    redraw();
  }
}

export function renderReleaseView(opts: {
  state: ReleaseState;
  cur: CurriculumDoc | null;
  redraw: () => void;
  reloadStatus: () => Promise<void>;
}): TemplateResult {
  const { state, cur, redraw, reloadStatus } = opts;

  const runValidate = async () => {
    state.validating = true;
    state.validationError = "";
    redraw();
    try {
      state.validation = await studioApi.validate();
    } catch (e) {
      state.validationError = e instanceof Error ? e.message : L("Validasi gagal.", "Validation failed.");
    } finally {
      state.validating = false;
      redraw();
    }
  };

  const runCommit = async (e: Event) => {
    e.preventDefault();
    state.commitError = "";
    state.commitResult = "";
    const msg = state.commitMsg.trim();
    if (!msg) {
      state.commitError = L("Pesan commit wajib diisi.", "Commit message is required.");
      redraw();
      return;
    }
    state.committing = true;
    redraw();
    try {
      const r = await studioApi.gitCommit(msg);
      state.commitResult = `${r.sha.slice(0, 8)} — ${r.summary}`;
      state.commitMsg = "";
      say(L("Perubahan content/ berhasil di-commit.", "Committed content/ changes."));
      await Promise.all([loadGitDiff(state, redraw), reloadStatus()]);
    } catch (err) {
      state.commitError = err instanceof Error ? err.message : L("Commit gagal.", "Commit failed.");
    } finally {
      state.committing = false;
      redraw();
    }
  };

  const runBuild = async (singleSkill: boolean) => {
    state.building = true;
    state.buildError = "";
    state.buildResult = null;
    redraw();
    try {
      state.buildResult = await studioApi.build({
        ...(singleSkill && state.buildSkillId ? { skillId: state.buildSkillId } : {}),
        runTests: state.runTests,
        runWebBuild: singleSkill ? false : state.runWebBuild,
      });
      say(state.buildResult.ok ? L("Proses build selesai tanpa galat.", "Build succeeded.") : L("Ada langkah build yang gagal.", "Some build steps failed."));
    } catch (err) {
      state.buildError = err instanceof Error ? err.message : L("Build gagal.", "Build failed.");
    } finally {
      state.building = false;
      redraw();
    }
  };

  const owners = cur
    ? [...cur.nodes.map((n) => n.id), ...cur.combos.map((c) => c.id), ...cur.exams.map((x) => x.id)]
    : [];

  return html`<div class="studio-page studio-stack">
    <section class="studio-card studio-stack">
      <div class="studio-card-head">
        <div>
          <h2 class="title-m">${L("Validasi kurikulum & konten", "Curriculum & content validation")}</h2>
          <p class="body-s muted">${L("Menjalankan content/studio_cli.py validate terhadap seluruh JSON sumber.", "Runs content/studio_cli.py validate against all source JSON files.")}</p>
        </div>
        <md-filled-button ?disabled=${state.validating} @click=${runValidate}>
          ${icon("fix", "icon")}${state.validating ? L("Memvalidasi...", "Validating...") : L("Jalankan validasi", "Run validation")}
        </md-filled-button>
      </div>

      ${state.validationError ? html`<p class="studio-alert error" role="alert">${state.validationError}</p>` : nothing}

      ${state.validation ? html`
        <div class="studio-kpis">
          <div class="studio-kpi ${state.validation.ok ? "ok" : "bad"}">
            <span class="body-s">${L("Status", "Status")}</span>
            <strong>${state.validation.ok ? L("Lulus", "Passed") : L("Galat", "Errors")}</strong>
          </div>
          <div class="studio-kpi">
            <span class="body-s">${L("Galat", "Errors")}</span>
            <strong>${state.validation.errors?.length ?? 0}</strong>
          </div>
          <div class="studio-kpi">
            <span class="body-s">${L("Peringatan", "Warnings")}</span>
            <strong>${state.validation.warnings?.length ?? 0}</strong>
          </div>
          ${Object.entries(state.validation.stats ?? {}).map(([k, v]) => html`
            <div class="studio-kpi"><span class="body-s">${k}</span><strong>${String(v)}</strong></div>`)}
        </div>

        ${state.validation.coverage && Object.keys(state.validation.coverage).length ? html`
          <details class="studio-subcard">
            <summary class="title-s">${L("Cakupan (coverage)", "Coverage summary")}</summary>
            <pre class="studio-pre">${JSON.stringify(state.validation.coverage, null, 2)}</pre>
          </details>
        ` : nothing}

        ${state.validation.errors?.length ? html`
          <div class="studio-stack">
            <h3 class="title-s">${L("Daftar galat", "Errors")}</h3>
            <ul class="group">
              ${state.validation.errors.map((err) => html`<li class="studio-issue-row error">
                <div>
                  ${err.owner ? html`<a class="studio-code" href="#/studio/skill/${err.owner}">${err.owner}</a> ` : nothing}
                  ${err.file ? html`<span class="body-s muted">${err.file}</span> ` : nothing}
                  ${err.path ? html`<code class="studio-code">${err.path}</code>` : nothing}
                  <p class="body-m">${err.message}</p>
                </div>
              </li>`)}
            </ul>
          </div>
        ` : nothing}

        ${state.validation.warnings?.length ? html`
          <details class="studio-subcard">
            <summary class="title-s">${L("Peringatan", "Warnings")} (${state.validation.warnings.length})</summary>
            <ul class="studio-dep-list">
              ${state.validation.warnings.map((w) => html`<li>
                ${w.owner ? html`<a href="#/studio/skill/${w.owner}">${w.owner}</a>: ` : nothing}${w.message}
              </li>`)}
            </ul>
          </details>
        ` : nothing}
      ` : nothing}
    </section>

    <section class="studio-card studio-stack">
      <div class="studio-card-head">
        <div>
          <h2 class="title-m">${L("Git (khusus content/)", "Git (content/ only)")}</h2>
          <p class="body-s muted">${L("Hanya men-stage dan men-commit berkas di bawah direktori content/.", "Only stages and commits files under content/.")}</p>
        </div>
        <md-filled-tonal-button ?disabled=${state.diffLoading} @click=${() => loadGitDiff(state, redraw)}>
          ${icon("refresh", "icon")}${L("Muat ulang diff", "Refresh diff")}
        </md-filled-tonal-button>
      </div>

      ${state.diffError ? html`<p class="studio-alert error" role="alert">${state.diffError}</p>` : nothing}

      ${state.diff ? html`
        ${state.diff.files.length === 0
          ? html`<p class="body-m muted">${L("Tidak ada perubahan di content/.", "No uncommitted changes under content/.")}</p>`
          : html`
            <div class="chips">
              ${state.diff.files.map((f) => html`<span class="tag body-s"><strong>${f.status}</strong>&nbsp;${f.path}</span>`)}
            </div>
            ${state.diff.diff ? html`<details class="studio-subcard">
              <summary class="title-s">${L("Lihat git diff", "View git diff")} ${state.diff.truncated ? L("(terpotong 500 KB)", "(truncated at 500 KB)") : ""}</summary>
              <pre class="studio-pre">${state.diff.diff}</pre>
            </details>` : nothing}
          `}

        <form class="studio-inline-row" @submit=${runCommit}>
          <input type="text" maxlength="200" placeholder=${L("Pesan commit untuk content/...", "Commit message for content/...")}
            .value=${state.commitMsg} @input=${(e: Event) => { state.commitMsg = (e.target as HTMLInputElement).value; }} />
          <md-filled-button type="submit" ?disabled=${state.committing || state.diff.files.length === 0}>
            ${state.committing ? L("Menyimpan...", "Committing...") : L("Commit content/", "Commit content/")}
          </md-filled-button>
        </form>
        ${state.commitError ? html`<p class="studio-alert error" role="alert">${state.commitError}</p>` : nothing}
        ${state.commitResult ? html`<p class="studio-alert ok" role="status">${state.commitResult}</p>` : nothing}
      ` : nothing}
    </section>

    <section class="studio-card studio-stack">
      <h2 class="title-m">${L("Bangun & Rilis", "Build & Release")}</h2>
      <div class="studio-grid-2">
        <label class="studio-field">
          <span class="label-l">${L("Bangun satu keterampilan (opsional)", "Rebuild single skill (optional)")}</span>
          <select .value=${state.buildSkillId} @change=${(e: Event) => { state.buildSkillId = (e.target as HTMLSelectElement).value; redraw(); }}>
            <option value="">${L("— Pilih skill/combo/exam —", "— Pick skill/combo/exam —")}</option>
            ${owners.map((id) => html`<option value=${id}>${id}</option>`)}
          </select>
        </label>
        <div class="studio-checks">
          <label class="studio-check">
            <input type="checkbox" .checked=${state.runTests} @change=${(e: Event) => { state.runTests = (e.target as HTMLInputElement).checked; redraw(); }} />
            <span>${L("Jalankan tes (node --test)", "Run tests (node --test)")}</span>
          </label>
          <label class="studio-check">
            <input type="checkbox" .checked=${state.runWebBuild} @change=${(e: Event) => { state.runWebBuild = (e.target as HTMLInputElement).checked; redraw(); }} />
            <span>${L("Bangun produksi (tsc + vite build)", "Production build (tsc + vite build)")}</span>
          </label>
        </div>
      </div>

      <div class="studio-actions">
        <md-filled-tonal-button ?disabled=${state.building || !state.buildSkillId} @click=${() => runBuild(true)}>
          ${icon("bolt", "icon")}${L("Bangun keterampilan terpilih", "Rebuild selected skill")}
        </md-filled-tonal-button>
        <md-filled-button ?disabled=${state.building} @click=${() => runBuild(false)}>
          ${icon("repair", "icon")}${state.building ? L("Sedang membangun...", "Building...") : L("Bangun semua konten", "Build all content")}
        </md-filled-button>
      </div>

      ${state.buildError ? html`<p class="studio-alert error" role="alert">${state.buildError}</p>` : nothing}
      ${state.buildResult ? html`<div class="studio-stack">
        ${state.buildResult.steps.map((s) => html`<details class="studio-subcard" ?open=${!s.ok}>
          <summary class="title-s">
            <span class="studio-pill ${s.ok ? "ok" : "bad"}">${s.ok ? "OK" : "FAIL"}</span>
            ${s.name} <span class="body-s muted">(${s.durationMs} ms)</span>
          </summary>
          ${s.stdout ? html`<pre class="studio-pre">${s.stdout}</pre>` : nothing}
          ${s.stderr ? html`<pre class="studio-pre error">${s.stderr}</pre>` : nothing}
        </details>`)}
      </div>` : nothing}
    </section>
  </div>`;
}
