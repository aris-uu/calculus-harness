// Curriculum browser, strand/topic/quiz editors, and skill metadata editor (with live cycle check).
import { html, nothing, type TemplateResult } from "lit";
import { L, lang } from "../i18n.ts";
import { icon } from "../icon.ts";
import { row, say } from "../parts.ts";
import { starterQuestion } from "./question.ts";
import {
  studioApi,
  StudioApiError,
  type AutoConfig,
  type CurriculumCombo,
  type CurriculumDoc,
  type CurriculumExam,
  type CurriculumGate,
  type CurriculumNode,
  type CurriculumQuiz,
  type CurriculumStrand,
  type NodeKind,
  type StudioStatus,
} from "./api.ts";

export type CurriculumSection = "skills" | "combos" | "exams" | "quizzes" | "structure";
export type NodeKindFilter = "all" | "concept" | "skill" | "atomic";

export interface CurriculumState {
  search: string;
  section: CurriculumSection;
  kindFilter: NodeKindFilter;
  strand: string;
  topic: string;
  missingLessonOnly: boolean;
  creating: boolean;
  createKind: "skill" | "combo" | "exam";
  createNodeKind: NodeKind;
  createId: string;
  createTitle: string;
  createEn: string;
  createStrand: string;
  createTopic: string;
  createLv: number;
  createAutoSecs: number;
  createAutoQs: string;
  createAutoGroup: string;
  createAutoGridRow: string;
  createAutoGridCol: string;
  createAutoProbe: boolean;
  createPts: number;
  createUses: string[];
  createTopics: string[];
  createError: string;
  saving: boolean;
  editingQuizId: string | null;
  newQuizOpen: boolean;
  newQuiz: CurriculumQuiz;
  newStrand: CurriculumStrand;
  newGate: CurriculumGate;
}

export function initCurriculumState(cur: CurriculumDoc | null): CurriculumState {
  return {
    search: "",
    section: "skills",
    kindFilter: "all",
    strand: "",
    topic: "",
    missingLessonOnly: false,
    creating: false,
    createKind: "skill",
    createNodeKind: "concept",
    createId: "",
    createTitle: "",
    createEn: "",
    createStrand: cur?.strands[0]?.id ?? "",
    createTopic: cur?.gates[0]?.id ?? "",
    createLv: 1,
    createAutoSecs: 4,
    createAutoQs: "",
    createAutoGroup: "",
    createAutoGridRow: "",
    createAutoGridCol: "",
    createAutoProbe: true,
    createPts: 3,
    createUses: [],
    createTopics: [],
    createError: "",
    saving: false,
    editingQuizId: null,
    newQuizOpen: false,
    newQuiz: { id: "", title: "", en: "", min: 45, items: [], topics: [], kind: "kuis" },
    newStrand: { id: "", title: "", en: "" },
    newGate: { id: "", title: "", en: "" },
  };
}

const titleOf = (x: { title: string; en: string }) => (lang === "en" && x.en ? x.en : x.title);
const isAtomicSkill = (n: CurriculumNode): boolean => n.kind === "skill" && !!n.auto?.group;

/** Returns a cycle path if setting `nodeId`'s `auto.group` to `candidateGroup` forms a cycle. */
export function detectGroupCycle(nodes: CurriculumNode[], nodeId: string, candidateGroup: string): string[] | null {
  if (!candidateGroup) return null;
  if (candidateGroup === nodeId) return [nodeId, nodeId];
  const parentMap = new Map<string, string | undefined>();
  for (const n of nodes) parentMap.set(n.id, n.id === nodeId ? candidateGroup : n.auto?.group);
  const path: string[] = [nodeId];
  const seen = new Set<string>([nodeId]);
  let cur: string | undefined = candidateGroup;
  while (cur) {
    path.push(cur);
    if (seen.has(cur)) return path;
    seen.add(cur);
    cur = parentMap.get(cur);
  }
  return null;
}

function buildAutoConfig(fields: {
  secs: number;
  qsText: string;
  group: string;
  gridRow: string;
  gridCol: string;
  probe: boolean;
}): { auto?: AutoConfig; error?: string } {
  const secs = Number(fields.secs);
  if (!Number.isFinite(secs) || secs <= 0) {
    return { error: L("Batas waktu (secs) harus berupa angka positif.", "Target seconds (secs) must be a positive number.") };
  }
  const rowStr = fields.gridRow.trim();
  const colStr = fields.gridCol.trim();
  let grid: [number, number] | undefined;
  if (rowStr || colStr) {
    const r = Number(rowStr);
    const c = Number(colStr);
    if (!rowStr || !colStr || !Number.isInteger(r) || r < 1 || !Number.isInteger(c) || c < 1) {
      return { error: L("Posisi kisi (grid) harus dua bilangan bulat positif (baris & kolom) atau keduanya kosong.", "Grid position must be two positive integers (row & col) or both blank.") };
    }
    grid = [r, c];
  }
  const qsList = fields.qsText.split(",").map((s) => s.trim()).filter(Boolean);
  const group = fields.group.trim();
  const auto: AutoConfig = { secs };
  if (qsList.length) auto.qs = qsList;
  if (group) auto.group = group;
  if (grid) auto.grid = grid;
  if (!fields.probe) auto.probe = false;
  return { auto };
}

/** Returns a cycle path if `skillId` requiring `candidateReq` (or current `reqList`) creates a cycle. */
export function detectCycle(nodes: CurriculumNode[], skillId: string, reqList: string[]): string[] | null {
  const map = new Map<string, string[]>();
  for (const n of nodes) map.set(n.id, n.id === skillId ? reqList : n.req);
  const visited = new Set<string>();
  const path: string[] = [skillId];
  const dfs = (cur: string): string[] | null => {
    for (const r of map.get(cur) ?? []) {
      if (r === skillId) return [...path, r];
      if (visited.has(r)) continue;
      visited.add(r);
      path.push(r);
      const found = dfs(r);
      if (found) return found;
      path.pop();
    }
    return null;
  };
  return dfs(skillId);
}

export function renderCurriculumView(opts: {
  cur: CurriculumDoc;
  status: StudioStatus;
  state: CurriculumState;
  redraw: () => void;
  reload: () => Promise<void>;
}): TemplateResult {
  const { cur, status, state, redraw, reload } = opts;
  const lessonSet = new Set(status.lessonIds ?? []);
  const strandMap = new Map(cur.strands.map((s) => [s.id, s]));
  const gateMap = new Map(cur.gates.map((g) => [g.id, g]));
  const q = state.search.trim().toLowerCase();

  const matchesText = (...fields: (string | undefined)[]) =>
    !q || fields.some((f) => (f ?? "").toLowerCase().includes(q));

  const conceptCount = cur.nodes.filter((n) => n.kind === "concept").length;
  const skillCount = cur.nodes.filter((n) => n.kind === "skill").length;
  const atomicCount = cur.nodes.filter(isAtomicSkill).length;

  const filteredSkills = cur.nodes.filter((n) => {
    if (state.kindFilter === "concept" && n.kind !== "concept") return false;
    if (state.kindFilter === "skill" && n.kind !== "skill") return false;
    if (state.kindFilter === "atomic" && !isAtomicSkill(n)) return false;
    if (state.strand && n.strand !== state.strand) return false;
    if (state.topic && n.topic !== state.topic) return false;
    if (state.missingLessonOnly) {
      if (lessonSet.has(n.id)) return false;
      if (state.kindFilter !== "atomic" && isAtomicSkill(n)) return false;
    }
    return matchesText(n.id, n.title, n.en, n.topic, n.strand, n.auto?.group);
  });
  const filteredCombos = cur.combos.filter((c) => matchesText(c.id, ...c.uses));
  const filteredExams = cur.exams.filter((x) => matchesText(x.id, ...x.uses, ...x.topics));
  const filteredQuizzes = cur.quizzes.filter((z) => matchesText(z.id, z.title, z.en, z.kind));

  const saveCur = async (next: CurriculumDoc, msg: string) => {
    state.saving = true;
    redraw();
    try {
      await studioApi.putCurriculum(next);
      say(msg);
      await reload();
    } catch (e) {
      say(e instanceof Error ? e.message : L("Gagal menyimpan kurikulum", "Failed to save curriculum"));
    } finally {
      state.saving = false;
      redraw();
    }
  };

  const handleCreate = async (e: Event) => {
    e.preventDefault();
    state.createError = "";
    const id = state.createId.trim();
    if (!/^[a-z][a-z0-9_]{1,60}$/.test(id)) {
      state.createError = L("ID harus huruf kecil/angka/garis bawah, diawali huruf (2–61 karakter).", "ID must be lowercase letters/digits/underscores, starting with a letter (2–61 chars).");
      redraw();
      return;
    }
    state.saving = true;
    redraw();
    try {
      let meta: CurriculumNode | CurriculumCombo | CurriculumExam;
      if (state.createKind === "skill") {
        let auto: AutoConfig | undefined;
        if (state.createNodeKind === "skill") {
          const built = buildAutoConfig({
            secs: state.createAutoSecs,
            qsText: state.createAutoQs,
            group: state.createAutoGroup,
            gridRow: state.createAutoGridRow,
            gridCol: state.createAutoGridCol,
            probe: state.createAutoProbe,
          });
          if (built.error) {
            state.createError = built.error;
            state.saving = false;
            redraw();
            return;
          }
          auto = built.auto;
        }
        meta = {
          id,
          kind: state.createNodeKind,
          strand: state.createStrand || cur.strands[0]?.id || "",
          topic: state.createTopic || cur.gates[0]?.id || "",
          title: state.createTitle.trim() || id,
          en: state.createEn.trim(),
          description: "",
          req: [],
          lv: Number(state.createLv) || 1,
          conf: [],
          ...(auto ? { auto } : {}),
        };
      } else if (state.createKind === "combo") {
        meta = { id, uses: [...state.createUses] };
      } else {
        meta = { id, topics: [...state.createTopics], uses: [...state.createUses], pts: Number(state.createPts) || 3 };
      }
      await studioApi.createSkill({ kind: state.createKind, meta, questions: [starterQuestion("input")] });
      state.creating = false;
      state.createId = "";
      state.createTitle = "";
      state.createEn = "";
      state.createNodeKind = "concept";
      state.createAutoSecs = 4;
      state.createAutoQs = "";
      state.createAutoGroup = "";
      state.createAutoGridRow = "";
      state.createAutoGridCol = "";
      state.createAutoProbe = true;
      say(L("Berhasil dibuat.", "Created."));
      await reload();
      location.hash = `#/studio/skill/${id}`;
    } catch (err) {
      state.createError = err instanceof Error ? err.message : L("Gagal membuat entri baru.", "Failed to create entry.");
    } finally {
      state.saving = false;
      redraw();
    }
  };

  const sections: [CurriculumSection, string, number][] = [
    ["skills", L("Simpul kurikulum", "Curriculum nodes"), cur.nodes.length],
    ["combos", L("Kombinasi", "Combos"), cur.combos.length],
    ["exams", L("Ujian", "Exams"), cur.exams.length],
    ["quizzes", L("Kuis", "Quizzes"), cur.quizzes.length],
    ["structure", L("Bidang & Topik", "Strands & Topics"), cur.strands.length + cur.gates.length],
  ];

  return html`<div class="studio-page">
    <div class="studio-toolbar">
      <div class="studio-search">
        ${icon("search")}
        <input type="search" .value=${state.search} placeholder=${L("Cari id, judul, topik...", "Search id, title, topic...")}
          @input=${(e: Event) => { state.search = (e.target as HTMLInputElement).value; redraw(); }} />
      </div>
      <md-filled-button @click=${() => { state.creating = !state.creating; state.createError = ""; redraw(); }}>
        ${icon("add", "icon")}${L("Buat baru", "New item")}
      </md-filled-button>
    </div>

    <div class="chips studio-chips" role="tablist" aria-label=${L("Kategori kurikulum", "Curriculum category")}>
      ${sections.map(([k, label, count]) => html`
        <button type="button" class="chip label-l" aria-pressed=${state.section === k}
          @click=${() => { state.section = k; redraw(); }}>
          <span>${label} (${count})</span>
        </button>`)}
    </div>

    ${state.creating ? html`
      <form class="studio-card studio-form" @submit=${handleCreate}>
        <div class="studio-card-head">
          <h2 class="title-m">${L("Tambah simpul, kombinasi, atau ujian", "Create node, combo, or exam")}</h2>
          <md-icon-button type="button" aria-label=${L("Tutup", "Close")} @click=${() => { state.creating = false; redraw(); }}>${icon("close")}</md-icon-button>
        </div>
        <div class="studio-grid-2">
          <label class="studio-field">
            <span class="label-l">${L("Kategori entri", "Entry type")}</span>
            <select .value=${state.createKind} @change=${(e: Event) => { state.createKind = (e.target as HTMLSelectElement).value as "skill" | "combo" | "exam"; redraw(); }}>
              <option value="skill">${L("Konsep / Keterampilan (node)", "Concept / Skill (node)")}</option>
              <option value="combo">${L("Kombinasi (m_*)", "Combo (m_*)")}</option>
              <option value="exam">${L("Soal ujian (x_*)", "Exam (x_*)")}</option>
            </select>
          </label>
          <label class="studio-field">
            <span class="label-l">ID</span>
            <input type="text" required placeholder="lim_sub / mul_6_7 / m_chain / x_uts1" .value=${state.createId}
              @input=${(e: Event) => { state.createId = (e.target as HTMLInputElement).value; }} />
          </label>
        </div>
        ${state.createKind === "skill" ? html`
          <div class="studio-grid-2">
            <label class="studio-field">
              <span class="label-l">${L("Jenis simpul (kind)", "Node kind")}</span>
              <select .value=${state.createNodeKind} @change=${(e: Event) => { state.createNodeKind = (e.target as HTMLSelectElement).value as NodeKind; redraw(); }}>
                <option value="concept">${L("Konsep", "Concept")}</option>
                <option value="skill">${L("Keterampilan otomatisasi", "Automaticity skill")}</option>
              </select>
            </label>
            <label class="studio-field">
              <span class="label-l">${L("Tingkat (lv)", "Level (lv)")}</span>
              <input type="number" step="0.1" .value=${String(state.createLv)} @input=${(e: Event) => { state.createLv = Number((e.target as HTMLInputElement).value); }} />
            </label>
            <label class="studio-field">
              <span class="label-l">${L("Judul (ID)", "Title (ID)")}</span>
              <input type="text" required .value=${state.createTitle} @input=${(e: Event) => { state.createTitle = (e.target as HTMLInputElement).value; }} />
            </label>
            <label class="studio-field">
              <span class="label-l">${L("Judul (EN)", "Title (EN)")}</span>
              <input type="text" .value=${state.createEn} @input=${(e: Event) => { state.createEn = (e.target as HTMLInputElement).value; }} />
            </label>
            <label class="studio-field">
              <span class="label-l">${L("Bidang (strand)", "Strand")}</span>
              <select .value=${state.createStrand} @change=${(e: Event) => { state.createStrand = (e.target as HTMLSelectElement).value; redraw(); }}>
                ${cur.strands.map((s) => html`<option value=${s.id}>${s.id} — ${titleOf(s)}</option>`)}
              </select>
            </label>
            <label class="studio-field">
              <span class="label-l">${L("Topik (gate)", "Topic (gate)")}</span>
              <select .value=${state.createTopic} @change=${(e: Event) => { state.createTopic = (e.target as HTMLSelectElement).value; redraw(); }}>
                ${cur.gates.map((g) => html`<option value=${g.id}>${g.id} — ${titleOf(g)}</option>`)}
              </select>
            </label>
          </div>
          ${state.createNodeKind === "skill" ? html`
            <div class="studio-subcard studio-stack">
              <span class="title-s">${L("Pengaturan otomatisasi (auto)", "Automaticity settings (auto)")}</span>
              <div class="studio-grid-2">
                <label class="studio-field">
                  <span class="label-l">${L("Batas waktu (secs)", "Target seconds (secs)")}</span>
                  <input type="number" min="0.5" step="0.5" required .value=${String(state.createAutoSecs)}
                    @input=${(e: Event) => { state.createAutoSecs = Number((e.target as HTMLInputElement).value); }} />
                </label>
                <label class="studio-field">
                  <span class="label-l">${L("Soal khusus (qs, kosong = semua)", "Specific questions (qs, blank = all)")}</span>
                  <input type="text" placeholder="id.1, id.2" .value=${state.createAutoQs}
                    @input=${(e: Event) => { state.createAutoQs = (e.target as HTMLInputElement).value; }} />
                </label>
                <label class="studio-field">
                  <span class="label-l">${L("Induk kelompok (auto.group, opsional)", "Parent group (auto.group, optional)")}</span>
                  <select .value=${state.createAutoGroup} @change=${(e: Event) => { state.createAutoGroup = (e.target as HTMLSelectElement).value; redraw(); }}>
                    <option value="">${L("— Tidak ada (mandiri) —", "— None (standalone) —")}</option>
                    ${cur.nodes.map((n) => html`<option value=${n.id}>${n.id} — ${titleOf(n)}</option>`)}
                  </select>
                </label>
                <div class="studio-field">
                  <span class="label-l">${L("Posisi kisi (grid: baris, kolom)", "Fluency grid (row, col)")}</span>
                  <div class="studio-grid-pair">
                    <input type="number" min="1" step="1" placeholder=${L("Baris", "Row")} .value=${state.createAutoGridRow}
                      @input=${(e: Event) => { state.createAutoGridRow = (e.target as HTMLInputElement).value; }} />
                    <input type="number" min="1" step="1" placeholder=${L("Kolom", "Col")} .value=${state.createAutoGridCol}
                      @input=${(e: Event) => { state.createAutoGridCol = (e.target as HTMLInputElement).value; }} />
                  </div>
                </div>
                <label class="studio-check span-2">
                  <input type="checkbox" .checked=${state.createAutoProbe}
                    @change=${(e: Event) => { state.createAutoProbe = (e.target as HTMLInputElement).checked; redraw(); }} />
                  <span>${L("Sertakan dalam tes diagnostik awal (probe)", "Include in MCMC diagnostic probe (probe)")}</span>
                </label>
              </div>
            </div>
          ` : nothing}
        ` : html`
          <div class="studio-grid-2">
            <label class="studio-field">
              <span class="label-l">${L("Keterampilan yang dipakai (uses, pisahkan koma)", "Skills used (comma-separated)")}</span>
              <input type="text" placeholder="lim_sub, der_pow" .value=${state.createUses.join(", ")}
                @input=${(e: Event) => { state.createUses = (e.target as HTMLInputElement).value.split(",").map((s) => s.trim()).filter(Boolean); }} />
            </label>
            ${state.createKind === "exam" ? html`
              <label class="studio-field">
                <span class="label-l">${L("Topik (pisahkan koma)", "Topics (comma-separated)")}</span>
                <input type="text" .value=${state.createTopics.join(", ")}
                  @input=${(e: Event) => { state.createTopics = (e.target as HTMLInputElement).value.split(",").map((s) => s.trim()).filter(Boolean); }} />
              </label>
              <label class="studio-field">
                <span class="label-l">${L("Bobot poin (pts)", "Points (pts)")}</span>
                <input type="number" min="1" step="1" .value=${String(state.createPts)}
                  @input=${(e: Event) => { state.createPts = Number((e.target as HTMLInputElement).value); }} />
              </label>
            ` : nothing}
          </div>
        `}
        ${state.createError ? html`<p class="studio-alert error" role="alert">${state.createError}</p>` : nothing}
        <div class="studio-actions">
          <md-text-button type="button" @click=${() => { state.creating = false; redraw(); }}>${L("Batal", "Cancel")}</md-text-button>
          <md-filled-button type="submit" ?disabled=${state.saving}>${L("Buat & buka", "Create & open")}</md-filled-button>
        </div>
      </form>
    ` : nothing}

    ${state.section === "skills" ? html`
      <div class="chips studio-chips" role="group" aria-label=${L("Filter jenis simpul", "Filter node kind")}>
        ${([
          ["all", L("Semua", "All"), cur.nodes.length],
          ["concept", L("Konsep", "Concepts"), conceptCount],
          ["skill", L("Keterampilan", "Skills"), skillCount],
          ["atomic", L("Fakta atomik", "Atomic facts"), atomicCount],
        ] as [NodeKindFilter, string, number][]).map(([k, label, count]) => html`
          <button type="button" class="chip label-l" aria-pressed=${state.kindFilter === k}
            @click=${() => { state.kindFilter = k; redraw(); }}>
            <span>${label} (${count})</span>
          </button>`)}
        <button type="button" class="chip label-l" aria-pressed=${state.missingLessonOnly}
          @click=${() => { state.missingLessonOnly = !state.missingLessonOnly; redraw(); }}>
          ${icon("warn")}<span>${L("Tanpa pelajaran", "Missing lesson")}</span>
        </button>
      </div>

      <div class="studio-filters">
        <label class="studio-field compact">
          <span class="body-s muted">${L("Bidang", "Strand")}</span>
          <select .value=${state.strand} @change=${(e: Event) => { state.strand = (e.target as HTMLSelectElement).value; redraw(); }}>
            <option value="">${L("Semua bidang", "All strands")}</option>
            ${cur.strands.map((s) => html`<option value=${s.id}>${s.id} · ${titleOf(s)}</option>`)}
          </select>
        </label>
        <label class="studio-field compact">
          <span class="body-s muted">${L("Topik", "Topic")}</span>
          <select .value=${state.topic} @change=${(e: Event) => { state.topic = (e.target as HTMLSelectElement).value; redraw(); }}>
            <option value="">${L("Semua topik", "All topics")}</option>
            ${cur.gates.map((g) => html`<option value=${g.id}>${titleOf(g)}</option>`)}
          </select>
        </label>
      </div>

      <p class="body-s muted">${L(`Menampilkan ${filteredSkills.length} dari ${cur.nodes.length} simpul.`, `Showing ${filteredSkills.length} of ${cur.nodes.length} nodes.`)}</p>
      <ul class="group">
        ${filteredSkills.map((n) => {
          const hasLes = lessonSet.has(n.id);
          const isSkillNode = n.kind === "skill";
          const isAtomic = isAtomicSkill(n);
          const sName = strandMap.get(n.strand)?.id ?? n.strand;
          const tName = gateMap.get(n.topic) ? titleOf(gateMap.get(n.topic)!) : n.topic;
          return row({
            href: `#/studio/skill/${n.id}`,
            start: html`<span class="studio-badge">${sName}</span>`,
            head: html`${titleOf(n)} <code class="studio-code">${n.id}</code>`,
            sub: html`${tName} · lv ${n.lv} · ${L(`prasyarat: ${n.req.length}`, `prereqs: ${n.req.length}`)} · ${isSkillNode
              ? html`<span class="studio-pill skill">${L("Keterampilan", "Skill")}${n.auto ? ` · ${n.auto.secs}s` : ""}</span>`
              : html`<span class="studio-pill concept">${L("Konsep", "Concept")}</span>`}${isAtomic
              ? html` <span class="studio-pill atomic">${L("Atomik", "Atomic")}${n.auto?.grid ? ` ${n.auto.grid[0]}×${n.auto.grid[1]}` : ""}</span> <code class="studio-code">↳ ${n.auto!.group}</code>`
              : nothing}${!hasLes && !isAtomic ? html` · <span class="studio-pill warn">${L("Belum ada pelajaran", "No lesson")}</span>` : nothing}`,
            end: icon("right"),
          });
        })}
      </ul>
    ` : nothing}

    ${state.section === "combos" ? html`
      <ul class="group">
        ${filteredCombos.map((c) => row({
          href: `#/studio/skill/${c.id}`,
          start: icon("graph"),
          head: html`<code class="studio-code">${c.id}</code>`,
          sub: `${L("Menggabungkan:", "Combines:")} ${c.uses.join(", ") || "—"}`,
          end: icon("right"),
        }))}
      </ul>
    ` : nothing}

    ${state.section === "exams" ? html`
      <ul class="group">
        ${filteredExams.map((x) => row({
          href: `#/studio/skill/${x.id}`,
          start: icon("paper"),
          head: html`<code class="studio-code">${x.id}</code> · ${x.pts} ${L("poin", "pts")}`,
          sub: `${L("Topik:", "Topics:")} ${x.topics.join(", ") || "—"} · ${L("Keterampilan:", "Skills:")} ${x.uses.join(", ") || "—"}`,
          end: icon("right"),
        }))}
      </ul>
    ` : nothing}

    ${state.section === "quizzes" ? renderQuizzesEditor(cur, filteredQuizzes, state, redraw, saveCur) : nothing}

    ${state.section === "structure" ? renderStructureEditor(cur, state, redraw, saveCur) : nothing}
  </div>`;
}

function renderQuizzesEditor(
  cur: CurriculumDoc,
  filtered: CurriculumQuiz[],
  state: CurriculumState,
  redraw: () => void,
  saveCur: (next: CurriculumDoc, msg: string) => Promise<void>,
): TemplateResult {
  const updateQuiz = (id: string, patch: Partial<CurriculumQuiz>) => {
    const next: CurriculumDoc = {
      ...cur,
      quizzes: cur.quizzes.map((z) => (z.id === id ? { ...z, ...patch } : z)),
    };
    void saveCur(next, L("Kuis disimpan.", "Quiz saved."));
  };
  const deleteQuiz = (id: string) => {
    const next: CurriculumDoc = { ...cur, quizzes: cur.quizzes.filter((z) => z.id !== id) };
    void saveCur(next, L("Kuis dihapus.", "Quiz deleted."));
  };
  const addQuiz = (e: Event) => {
    e.preventDefault();
    if (!state.newQuiz.id.trim()) return;
    const next: CurriculumDoc = { ...cur, quizzes: [...cur.quizzes, { ...state.newQuiz, id: state.newQuiz.id.trim() }] };
    state.newQuizOpen = false;
    state.newQuiz = { id: "", title: "", en: "", min: 45, items: [], topics: [], kind: "kuis" };
    void saveCur(next, L("Kuis ditambahkan.", "Quiz added."));
  };

  return html`
    <div class="studio-actions">
      <md-filled-tonal-button @click=${() => { state.newQuizOpen = !state.newQuizOpen; redraw(); }}>
        ${icon("add", "icon")}${L("Tambah kuis/ujian", "Add quiz/exam paper")}
      </md-filled-tonal-button>
    </div>
    ${state.newQuizOpen ? html`
      <form class="studio-card studio-form" @submit=${addQuiz}>
        <h3 class="title-m">${L("Kuis baru", "New quiz")}</h3>
        <div class="studio-grid-2">
          <label class="studio-field"><span class="label-l">ID</span><input type="text" required .value=${state.newQuiz.id} @input=${(e: Event) => { state.newQuiz.id = (e.target as HTMLInputElement).value; }} /></label>
          <label class="studio-field"><span class="label-l">${L("Jenis", "Kind")}</span>
            <select .value=${state.newQuiz.kind} @change=${(e: Event) => { state.newQuiz.kind = (e.target as HTMLSelectElement).value as CurriculumQuiz["kind"]; }}>
              <option value="kuis">kuis</option><option value="uts">uts</option><option value="uas">uas</option>
            </select></label>
          <label class="studio-field"><span class="label-l">${L("Judul (ID)", "Title (ID)")}</span><input type="text" required .value=${state.newQuiz.title} @input=${(e: Event) => { state.newQuiz.title = (e.target as HTMLInputElement).value; }} /></label>
          <label class="studio-field"><span class="label-l">${L("Judul (EN)", "Title (EN)")}</span><input type="text" .value=${state.newQuiz.en} @input=${(e: Event) => { state.newQuiz.en = (e.target as HTMLInputElement).value; }} /></label>
          <label class="studio-field"><span class="label-l">${L("Durasi (menit)", "Minutes")}</span><input type="number" min="1" .value=${String(state.newQuiz.min)} @input=${(e: Event) => { state.newQuiz.min = Number((e.target as HTMLInputElement).value) || 45; }} /></label>
          <label class="studio-field"><span class="label-l">${L("Topik (koma)", "Topics (comma)")}</span><input type="text" .value=${state.newQuiz.topics.join(", ")} @input=${(e: Event) => { state.newQuiz.topics = (e.target as HTMLInputElement).value.split(",").map((s) => s.trim()).filter(Boolean); }} /></label>
          <label class="studio-field span-2"><span class="label-l">${L("Butir soal/owner (koma)", "Items (comma)")}</span><input type="text" .value=${state.newQuiz.items.join(", ")} @input=${(e: Event) => { state.newQuiz.items = (e.target as HTMLInputElement).value.split(",").map((s) => s.trim()).filter(Boolean); }} /></label>
        </div>
        <div class="studio-actions">
          <md-text-button type="button" @click=${() => { state.newQuizOpen = false; redraw(); }}>${L("Batal", "Cancel")}</md-text-button>
          <md-filled-button type="submit" ?disabled=${state.saving}>${L("Simpan", "Save")}</md-filled-button>
        </div>
      </form>
    ` : nothing}
    <div class="studio-stack">
      ${filtered.map((z) => {
        const editing = state.editingQuizId === z.id;
        return html`<div class="studio-card">
          <div class="studio-card-head">
            <div>
              <h3 class="title-m">${titleOf(z)} <code class="studio-code">${z.id}</code></h3>
              <p class="body-s muted">${z.kind.toUpperCase()} · ${z.min} ${L("mnt", "min")} · ${z.items.length} ${L("butir", "items")} · ${z.topics.join(", ") || "—"}</p>
            </div>
            <div class="studio-actions">
              <md-text-button @click=${() => { state.editingQuizId = editing ? null : z.id; redraw(); }}>${editing ? L("Tutup", "Close") : L("Ubah", "Edit")}</md-text-button>
            </div>
          </div>
          ${editing ? html`
            <form class="studio-form" @submit=${(e: Event) => {
              e.preventDefault();
              const fd = new FormData(e.target as HTMLFormElement);
              updateQuiz(z.id, {
                title: String(fd.get("title") ?? ""),
                en: String(fd.get("en") ?? ""),
                min: Number(fd.get("min")) || 45,
                kind: String(fd.get("kind")) as CurriculumQuiz["kind"],
                topics: String(fd.get("topics") ?? "").split(",").map((s) => s.trim()).filter(Boolean),
                items: String(fd.get("items") ?? "").split(",").map((s) => s.trim()).filter(Boolean),
              });
              state.editingQuizId = null;
            }}>
              <div class="studio-grid-2">
                <label class="studio-field"><span class="label-l">${L("Judul (ID)", "Title (ID)")}</span><input name="title" type="text" required .value=${z.title} /></label>
                <label class="studio-field"><span class="label-l">${L("Judul (EN)", "Title (EN)")}</span><input name="en" type="text" .value=${z.en} /></label>
                <label class="studio-field"><span class="label-l">${L("Durasi (menit)", "Minutes")}</span><input name="min" type="number" min="1" .value=${String(z.min)} /></label>
                <label class="studio-field"><span class="label-l">${L("Jenis", "Kind")}</span>
                  <select name="kind" .value=${z.kind}><option value="kuis">kuis</option><option value="uts">uts</option><option value="uas">uas</option></select></label>
                <label class="studio-field span-2"><span class="label-l">${L("Topik (koma)", "Topics (comma)")}</span><input name="topics" type="text" .value=${z.topics.join(", ")} /></label>
                <label class="studio-field span-2"><span class="label-l">${L("Butir (koma)", "Items (comma)")}</span><input name="items" type="text" .value=${z.items.join(", ")} /></label>
              </div>
              <div class="studio-actions">
                <md-text-button type="button" class="danger-txt" @click=${() => deleteQuiz(z.id)}>${L("Hapus kuis", "Delete quiz")}</md-text-button>
                <span class="sp"></span>
                <md-filled-button type="submit" ?disabled=${state.saving}>${L("Simpan perubahan", "Save changes")}</md-filled-button>
              </div>
            </form>
          ` : nothing}
        </div>`;
      })}
    </div>`;
}

function renderStructureEditor(
  cur: CurriculumDoc,
  state: CurriculumState,
  redraw: () => void,
  saveCur: (next: CurriculumDoc, msg: string) => Promise<void>,
): TemplateResult {
  const saveStrand = (idx: number, patch: Partial<CurriculumStrand>) => {
    const strands = cur.strands.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    void saveCur({ ...cur, strands }, L("Bidang disimpan.", "Strand saved."));
  };
  const saveGate = (idx: number, patch: Partial<CurriculumGate>) => {
    const gates = cur.gates.map((g, i) => (i === idx ? { ...g, ...patch } : g));
    void saveCur({ ...cur, gates }, L("Topik disimpan.", "Topic saved."));
  };

  return html`<div class="studio-grid-2">
    <section class="studio-card studio-stack">
      <h2 class="title-m">${L("Bidang (Strands)", "Strands")}</h2>
      ${cur.strands.map((s, idx) => html`
        <form class="studio-inline-row" @submit=${(e: Event) => {
          e.preventDefault();
          const fd = new FormData(e.target as HTMLFormElement);
          saveStrand(idx, { title: String(fd.get("title") ?? ""), en: String(fd.get("en") ?? "") });
        }}>
          <code class="studio-code">${s.id}</code>
          <input name="title" aria-label=${L("Judul (ID)", "Title (ID)")} .value=${s.title} />
          <input name="en" aria-label=${L("Judul (EN)", "Title (EN)")} .value=${s.en} />
          <md-filled-tonal-button type="submit" ?disabled=${state.saving}>${L("Simpan", "Save")}</md-filled-tonal-button>
        </form>`)}
      <form class="studio-inline-row" @submit=${(e: Event) => {
        e.preventDefault();
        if (!state.newStrand.id.trim()) return;
        const next = { ...cur, strands: [...cur.strands, { id: state.newStrand.id.trim(), title: state.newStrand.title.trim(), en: state.newStrand.en.trim() }] };
        state.newStrand = { id: "", title: "", en: "" };
        void saveCur(next, L("Bidang ditambahkan.", "Strand added."));
      }}>
        <input placeholder="ID" .value=${state.newStrand.id} @input=${(e: Event) => { state.newStrand.id = (e.target as HTMLInputElement).value; }} />
        <input placeholder=${L("Judul (ID)", "Title (ID)")} .value=${state.newStrand.title} @input=${(e: Event) => { state.newStrand.title = (e.target as HTMLInputElement).value; }} />
        <input placeholder=${L("Judul (EN)", "Title (EN)")} .value=${state.newStrand.en} @input=${(e: Event) => { state.newStrand.en = (e.target as HTMLInputElement).value; }} />
        <md-filled-button type="submit" ?disabled=${state.saving}>${L("Tambah", "Add")}</md-filled-button>
      </form>
    </section>

    <section class="studio-card studio-stack">
      <h2 class="title-m">${L("Topik (Gates)", "Topics (Gates)")}</h2>
      ${cur.gates.map((g, idx) => html`
        <form class="studio-inline-row" @submit=${(e: Event) => {
          e.preventDefault();
          const fd = new FormData(e.target as HTMLFormElement);
          saveGate(idx, { title: String(fd.get("title") ?? ""), en: String(fd.get("en") ?? "") });
        }}>
          <code class="studio-code">${g.id}</code>
          <input name="title" aria-label=${L("Judul (ID)", "Title (ID)")} .value=${g.title} />
          <input name="en" aria-label=${L("Judul (EN)", "Title (EN)")} .value=${g.en} />
          <md-filled-tonal-button type="submit" ?disabled=${state.saving}>${L("Simpan", "Save")}</md-filled-tonal-button>
        </form>`)}
      <form class="studio-inline-row" @submit=${(e: Event) => {
        e.preventDefault();
        if (!state.newGate.id.trim()) return;
        const next = { ...cur, gates: [...cur.gates, { id: state.newGate.id.trim(), title: state.newGate.title.trim(), en: state.newGate.en.trim() }] };
        state.newGate = { id: "", title: "", en: "" };
        void saveCur(next, L("Topik ditambahkan.", "Topic added."));
      }}>
        <input placeholder="ID" .value=${state.newGate.id} @input=${(e: Event) => { state.newGate.id = (e.target as HTMLInputElement).value; }} />
        <input placeholder=${L("Judul (ID)", "Title (ID)")} .value=${state.newGate.title} @input=${(e: Event) => { state.newGate.title = (e.target as HTMLInputElement).value; }} />
        <input placeholder=${L("Judul (EN)", "Title (EN)")} .value=${state.newGate.en} @input=${(e: Event) => { state.newGate.en = (e.target as HTMLInputElement).value; }} />
        <md-filled-button type="submit" ?disabled=${state.saving}>${L("Tambah", "Add")}</md-filled-button>
      </form>
    </section>
  </div>`;
}

// ---- Skill / Combo / Exam Metadata Editor (Concept tab inside #/studio/skill/:id) ----

export interface SkillMetaState {
  owner: string;
  kind: "skill" | "combo" | "exam";
  node?: CurriculumNode;
  combo?: CurriculumCombo;
  exam?: CurriculumExam;
  autoSecs: number;
  autoQs: string;
  autoGroup: string;
  autoGridRow: string;
  autoGridCol: string;
  autoProbe: boolean;
  autoError: string;
  reqFilter: string;
  confFilter: string;
  usesFilter: string;
  saving: boolean;
  deleteConfirm: boolean;
  deleteError: string;
  dependents: Record<string, string[]> | null;
}

export function initSkillMetaState(cur: CurriculumDoc, owner: string): SkillMetaState | null {
  const node = cur.nodes.find((n) => n.id === owner);
  if (node) {
    return {
      owner,
      kind: "skill",
      node: structuredClone(node),
      autoSecs: node.auto?.secs ?? 4,
      autoQs: node.auto?.qs ? node.auto.qs.join(", ") : "",
      autoGroup: node.auto?.group ?? "",
      autoGridRow: node.auto?.grid ? String(node.auto.grid[0]) : "",
      autoGridCol: node.auto?.grid ? String(node.auto.grid[1]) : "",
      autoProbe: node.auto?.probe ?? true,
      autoError: "",
      reqFilter: "",
      confFilter: "",
      usesFilter: "",
      saving: false,
      deleteConfirm: false,
      deleteError: "",
      dependents: null,
    };
  }
  const combo = cur.combos.find((c) => c.id === owner);
  if (combo) {
    return {
      owner,
      kind: "combo",
      combo: structuredClone(combo),
      autoSecs: 4,
      autoQs: "",
      autoGroup: "",
      autoGridRow: "",
      autoGridCol: "",
      autoProbe: true,
      autoError: "",
      reqFilter: "",
      confFilter: "",
      usesFilter: "",
      saving: false,
      deleteConfirm: false,
      deleteError: "",
      dependents: null,
    };
  }
  const exam = cur.exams.find((x) => x.id === owner);
  if (exam) {
    return {
      owner,
      kind: "exam",
      exam: structuredClone(exam),
      autoSecs: 4,
      autoQs: "",
      autoGroup: "",
      autoGridRow: "",
      autoGridCol: "",
      autoProbe: true,
      autoError: "",
      reqFilter: "",
      confFilter: "",
      usesFilter: "",
      saving: false,
      deleteConfirm: false,
      deleteError: "",
      dependents: null,
    };
  }
  return null;
}

export function renderSkillMetaEditor(opts: {
  cur: CurriculumDoc;
  state: SkillMetaState;
  redraw: () => void;
  reload: () => Promise<void>;
}): TemplateResult {
  const { cur, state, redraw, reload } = opts;

  const chipPicker = (
    label: string,
    selected: string[],
    filter: string,
    setFilter: (v: string) => void,
    onToggle: (id: string) => void,
    excludeId?: string,
  ) => {
    const q = filter.trim().toLowerCase();
    const candidates = cur.nodes
      .filter((n) => n.id !== excludeId && !selected.includes(n.id) && (!q || n.id.includes(q) || n.title.toLowerCase().includes(q) || n.en.toLowerCase().includes(q)))
      .slice(0, 12);
    return html`<div class="studio-field span-2">
      <span class="label-l">${label}</span>
      <div class="chips">
        ${selected.length === 0 ? html`<span class="body-s muted">${L("Belum ada", "None")}</span>` : selected.map((id) => html`
          <button type="button" class="chip closes label-l" aria-pressed="true" @click=${() => { onToggle(id); redraw(); }}>
            <span>${id}</span>${icon("close")}
          </button>`)}
      </div>
      <input type="search" placeholder=${L("Cari & tambah skill...", "Search & add skill...")} .value=${filter}
        @input=${(e: Event) => { setFilter((e.target as HTMLInputElement).value); redraw(); }} />
      ${q ? html`<div class="chips">
        ${candidates.map((n) => html`
          <button type="button" class="chip label-l" @click=${() => { onToggle(n.id); setFilter(""); redraw(); }}>
            ${icon("add")}<span>${n.id} · ${titleOf(n)}</span>
          </button>`)}
      </div>` : nothing}
    </div>`;
  };

  const cycle = state.kind === "skill" && state.node ? detectCycle(cur.nodes, state.owner, state.node.req) : null;
  const groupCycle = state.kind === "skill" && state.node?.kind === "skill" && state.autoGroup
    ? detectGroupCycle(cur.nodes, state.owner, state.autoGroup)
    : null;

  const handleSave = async (e: Event) => {
    e.preventDefault();
    state.autoError = "";
    if (cycle) {
      say(L("Perbaiki siklus prasyarat terlebih dahulu.", "Fix prerequisite cycle first."));
      return;
    }
    if (groupCycle) {
      say(L("Perbaiki siklus auto.group terlebih dahulu.", "Fix auto.group cycle first."));
      return;
    }
    let builtAuto: AutoConfig | undefined;
    if (state.kind === "skill" && state.node?.kind === "skill") {
      const built = buildAutoConfig({
        secs: state.autoSecs,
        qsText: state.autoQs,
        group: state.autoGroup,
        gridRow: state.autoGridRow,
        gridCol: state.autoGridCol,
        probe: state.autoProbe,
      });
      if (built.error) {
        state.autoError = built.error;
        redraw();
        return;
      }
      builtAuto = built.auto;
    }
    state.saving = true;
    redraw();
    try {
      const next: CurriculumDoc = structuredClone(cur);
      if (state.kind === "skill" && state.node) {
        const updatedNode: CurriculumNode = { ...state.node };
        if (updatedNode.kind === "skill" && builtAuto) {
          updatedNode.auto = {
            ...builtAuto,
            ...(state.node.auto?.trick ? { trick: state.node.auto.trick } : {}),
            ...(state.node.auto?.fact ? { fact: state.node.auto.fact } : {}),
          }; // the form has no field for these yet
        } else {
          delete updatedNode.auto;
        }
        next.nodes = next.nodes.map((n) => (n.id === state.owner ? updatedNode : n));
      } else if (state.kind === "combo" && state.combo) {
        next.combos = next.combos.map((c) => (c.id === state.owner ? { ...state.combo! } : c));
      } else if (state.kind === "exam" && state.exam) {
        next.exams = next.exams.map((x) => (x.id === state.owner ? { ...state.exam! } : x));
      }
      await studioApi.putCurriculum(next);
      say(L("Metadata disimpan.", "Metadata saved."));
      await reload();
    } catch (err) {
      say(err instanceof Error ? err.message : L("Gagal menyimpan metadata.", "Failed to save metadata."));
    } finally {
      state.saving = false;
      redraw();
    }
  };

  const handleDelete = async () => {
    state.deleteError = "";
    state.dependents = null;
    state.saving = true;
    redraw();
    try {
      await studioApi.deleteSkill(state.owner);
      say(L("Berhasil dihapus.", "Deleted."));
      await reload();
      location.hash = "#/studio";
    } catch (err) {
      if (err instanceof StudioApiError && err.status === 409 && err.data.dependents) {
        state.deleteError = L("Tidak bisa dihapus karena masih dirujuk oleh item lain:", "Cannot delete because it is still referenced:");
        state.dependents = err.data.dependents as Record<string, string[]>;
      } else {
        state.deleteError = err instanceof Error ? err.message : L("Gagal menghapus.", "Failed to delete.");
      }
    } finally {
      state.saving = false;
      redraw();
    }
  };

  return html`<form class="studio-card studio-form" @submit=${handleSave}>
    ${state.kind === "skill" && state.node ? html`
      <div class="studio-grid-2">
        <label class="studio-field">
          <span class="label-l">${L("Jenis simpul (kind)", "Node kind")}</span>
          <select .value=${state.node.kind} @change=${(e: Event) => {
            state.node!.kind = (e.target as HTMLSelectElement).value as NodeKind;
            state.autoError = "";
            redraw();
          }}>
            <option value="concept">${L("Konsep", "Concept")}</option>
            <option value="skill">${L("Keterampilan otomatisasi", "Automaticity skill")}</option>
          </select>
        </label>
        <label class="studio-field">
          <span class="label-l">${L("Tingkat kesulitan (lv)", "Difficulty level (lv)")}</span>
          <input type="number" step="0.1" .value=${String(state.node.lv)} @input=${(e: Event) => { state.node!.lv = Number((e.target as HTMLInputElement).value); }} />
        </label>
        <label class="studio-field">
          <span class="label-l">${L("Judul (ID)", "Title (ID)")}</span>
          <input type="text" required .value=${state.node.title} @input=${(e: Event) => { state.node!.title = (e.target as HTMLInputElement).value; }} />
        </label>
        <label class="studio-field">
          <span class="label-l">${L("Judul (EN)", "Title (EN)")}</span>
          <input type="text" .value=${state.node.en} @input=${(e: Event) => { state.node!.en = (e.target as HTMLInputElement).value; }} />
        </label>
        <label class="studio-field span-2">
          <span class="label-l">${L("Deskripsi", "Description")}</span>
          <textarea rows="2" .value=${state.node.description ?? ""} @input=${(e: Event) => { state.node!.description = (e.target as HTMLTextAreaElement).value; }}></textarea>
        </label>
        <label class="studio-field">
          <span class="label-l">${L("Bidang (strand)", "Strand")}</span>
          <select .value=${state.node.strand} @change=${(e: Event) => { state.node!.strand = (e.target as HTMLSelectElement).value; redraw(); }}>
            ${cur.strands.map((s) => html`<option value=${s.id}>${s.id} — ${titleOf(s)}</option>`)}
          </select>
        </label>
        <label class="studio-field">
          <span class="label-l">${L("Topik (gate)", "Topic (gate)")}</span>
          <select .value=${state.node.topic} @change=${(e: Event) => { state.node!.topic = (e.target as HTMLSelectElement).value; redraw(); }}>
            ${cur.gates.map((g) => html`<option value=${g.id}>${g.id} — ${titleOf(g)}</option>`)}
          </select>
        </label>

        ${chipPicker(
          L("Prasyarat (req)", "Prerequisites (req)"),
          state.node.req,
          state.reqFilter,
          (v) => { state.reqFilter = v; },
          (id) => {
            const list = state.node!.req;
            state.node!.req = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
          },
          state.owner,
        )}
        ${cycle ? html`<p class="studio-alert error span-2" role="alert">${L("Siklus prasyarat terdeteksi:", "Prerequisite cycle detected:")} ${cycle.join(" → ")}</p>` : nothing}

        ${chipPicker(
          L("Sering tertukar (conf)", "Confusable skills (conf)"),
          state.node.conf,
          state.confFilter,
          (v) => { state.confFilter = v; },
          (id) => {
            const list = state.node!.conf;
            state.node!.conf = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
          },
          state.owner,
        )}
      </div>

      ${state.node.kind === "skill" ? html`
        <div class="studio-subcard studio-stack">
          <span class="title-s">${L("Pengaturan otomatisasi (auto)", "Automaticity settings (auto)")}</span>
          <div class="studio-grid-2">
            <label class="studio-field">
              <span class="label-l">${L("Batas waktu (secs)", "Target seconds (secs)")}</span>
              <input type="number" min="0.5" step="0.5" required .value=${String(state.autoSecs)}
                @input=${(e: Event) => { state.autoSecs = Number((e.target as HTMLInputElement).value); }} />
            </label>
            <label class="studio-field">
              <span class="label-l">${L("Soal khusus (qs, kosong = semua)", "Specific questions (qs, blank = all)")}</span>
              <input type="text" placeholder="q1, q2" .value=${state.autoQs}
                @input=${(e: Event) => { state.autoQs = (e.target as HTMLInputElement).value; }} />
            </label>
            <label class="studio-field">
              <span class="label-l">${L("Induk kelompok (auto.group, opsional)", "Parent group (auto.group, optional)")}</span>
              <select .value=${state.autoGroup} @change=${(e: Event) => { state.autoGroup = (e.target as HTMLSelectElement).value; redraw(); }}>
                <option value="">${L("— Tidak ada (mandiri) —", "— None (standalone) —")}</option>
                ${cur.nodes.filter((n) => n.id !== state.owner).map((n) => html`<option value=${n.id}>${n.id} — ${titleOf(n)}</option>`)}
              </select>
            </label>
            <div class="studio-field">
              <span class="label-l">${L("Posisi kisi (grid: baris, kolom)", "Fluency grid (row, col)")}</span>
              <div class="studio-grid-pair">
                <input type="number" min="1" step="1" placeholder=${L("Baris", "Row")} .value=${state.autoGridRow}
                  @input=${(e: Event) => { state.autoGridRow = (e.target as HTMLInputElement).value; }} />
                <input type="number" min="1" step="1" placeholder=${L("Kolom", "Col")} .value=${state.autoGridCol}
                  @input=${(e: Event) => { state.autoGridCol = (e.target as HTMLInputElement).value; }} />
              </div>
            </div>
            <label class="studio-check span-2">
              <input type="checkbox" .checked=${state.autoProbe}
                @change=${(e: Event) => { state.autoProbe = (e.target as HTMLInputElement).checked; redraw(); }} />
              <span>${L("Sertakan dalam tes diagnostik awal (probe)", "Include in MCMC diagnostic probe (probe)")}</span>
            </label>
          </div>
          ${groupCycle ? html`<p class="studio-alert error" role="alert">${L("Siklus auto.group terdeteksi:", "auto.group cycle detected:")} ${groupCycle.join(" → ")}</p>` : nothing}
          ${state.autoError ? html`<p class="studio-alert error" role="alert">${state.autoError}</p>` : nothing}
        </div>
      ` : nothing}
    ` : nothing}

    ${state.kind === "combo" && state.combo ? html`
      <div class="studio-grid-2">
        ${chipPicker(
          L("Keterampilan yang digabungkan (uses)", "Combined skills (uses)"),
          state.combo.uses,
          state.usesFilter,
          (v) => { state.usesFilter = v; },
          (id) => {
            const list = state.combo!.uses;
            state.combo!.uses = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
          },
        )}
      </div>
    ` : nothing}

    ${state.kind === "exam" && state.exam ? html`
      <div class="studio-grid-2">
        <label class="studio-field">
          <span class="label-l">${L("Bobot poin (pts)", "Points (pts)")}</span>
          <input type="number" min="1" step="1" .value=${String(state.exam.pts)} @input=${(e: Event) => { state.exam!.pts = Number((e.target as HTMLInputElement).value); }} />
        </label>
        <div class="studio-field span-2">
          <span class="label-l">${L("Topik (topics)", "Topics")}</span>
          <div class="chips">
            ${cur.gates.map((g) => {
              const on = state.exam!.topics.includes(g.id);
              return html`<button type="button" class="chip label-l" aria-pressed=${on}
                @click=${() => {
                  state.exam!.topics = on ? state.exam!.topics.filter((t) => t !== g.id) : [...state.exam!.topics, g.id];
                  redraw();
                }}><span>${g.id} · ${titleOf(g)}</span></button>`;
            })}
          </div>
        </div>
        ${chipPicker(
          L("Keterampilan yang diuji (uses)", "Tested skills (uses)"),
          state.exam.uses,
          state.usesFilter,
          (v) => { state.usesFilter = v; },
          (id) => {
            const list = state.exam!.uses;
            state.exam!.uses = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
          },
        )}
      </div>
    ` : nothing}

    ${state.deleteError ? html`
      <div class="studio-alert error" role="alert">
        <p>${state.deleteError}</p>
        ${state.dependents ? html`<ul class="studio-dep-list">
          ${Object.entries(state.dependents).filter(([k, v]) => k !== "total" && Array.isArray(v) && v.length > 0).map(([k, v]) => html`
            <li><strong>${k === "children" ? L("Anak (auto.group)", "Children (auto.group)") : k}:</strong> ${v.map((id) => html`<a href="#/studio/skill/${id}">${id}</a> `)}</li>`)}
        </ul>` : nothing}
      </div>
    ` : nothing}

    <div class="studio-actions">
      ${state.deleteConfirm ? html`
        <md-filled-tonal-button type="button" class="danger-btn" ?disabled=${state.saving} @click=${handleDelete}>${L("Konfirmasi hapus", "Confirm delete")}</md-filled-tonal-button>
        <md-text-button type="button" @click=${() => { state.deleteConfirm = false; redraw(); }}>${L("Batal", "Cancel")}</md-text-button>
      ` : html`
        <md-text-button type="button" class="danger-txt" @click=${() => { state.deleteConfirm = true; redraw(); }}>${icon("trash", "icon")}${L("Hapus", "Delete")}</md-text-button>
      `}
      <span class="sp"></span>
      <md-filled-button type="submit" ?disabled=${state.saving || !!cycle || !!groupCycle}>${L("Simpan metadata", "Save metadata")}</md-filled-button>
    </div>
  </form>`;
}
