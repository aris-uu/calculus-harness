// Typed frontend client and source-JSON types for the dev-only Content Studio (/api/studio/*).
import type { Lesson, PlotSpec, Question, Variant } from "../data.ts";
import type { QKind } from "../engine.ts";
import type { KindVerdict } from "../kinds/check.ts";
import type { Line, LineVerdict } from "../lines.ts";
import type { Verdict } from "../math.ts";

export interface CurriculumStrand { id: string; title: string; en: string }
export interface CurriculumGate { id: string; title: string; en: string }
export type NodeKind = "concept" | "skill";
export interface AutoConfig {
  secs: number;
  qs?: string[] | null;
  group?: string;
  grid?: [number, number];
  probe?: boolean;
  /** A mental-math trick: its group on the page, and the formula shown there. */
  trick?: { set: string; ex: string };
  /** A memorized fact: its group on the page, and the formula shown there. */
  fact?: { set: string; ex: string };
}
export interface CurriculumNode {
  id: string;
  kind: NodeKind;
  strand: string;
  title: string;
  en: string;
  description?: string;
  req: string[];
  lv: number;
  conf: string[];
  topic: string;
  auto?: AutoConfig;
}
export interface CurriculumCombo { id: string; uses: string[] }
export interface CurriculumExam { id: string; topics: string[]; uses: string[]; pts: number }
export interface CurriculumQuiz {
  id: string;
  title: string;
  en: string;
  min: number;
  items: string[];
  topics: string[];
  kind: "kuis" | "uts" | "uas";
}
export interface CurriculumDoc {
  version: number;
  strands: CurriculumStrand[];
  gates: CurriculumGate[];
  nodes: CurriculumNode[];
  combos: CurriculumCombo[];
  exams: CurriculumExam[];
  quizzes: CurriculumQuiz[];
}

export interface GenCall { $gen: string; args?: Record<string, unknown> }
export interface ExprTag { $expr: string }
export interface FnTag { $fn: string }
export type FigSpec = string | GenCall;

export interface LessonSource {
  skill: string;
  idea: string;
  rule?: string;
  ex?: number | string;
  trap?: string;
  fig?: FigSpec;
  viz?: PlotSpec;
}

export interface StepSource {
  do: string;
  line?: string;
  skill?: string;
  why?: string;
  ask?: string;
  a?: string;
  l?: string;
  /** The line with [[…]] around what is typed, one box each. */
  boxes?: string;
  /** Done in the head: not asked the second time. */
  mental?: boolean;
}

export interface WorkSource {
  vals?: Record<string, string>;
  solve?: [string, string[]];
  curve?: string;
  integral?: [string, string, string?, string?];
  limit?: [string, string, string, ("+" | "-")?];
}

export type BadEntry = string | [string, string | null];
export type McSide = string | GenCall;
export type McWrong = McSide | [McSide, string?, string?];

export interface QuestionTemplate {
  kind: QKind;
  prompt: string;
  // input
  ans?: string | string[];
  bad?: Record<string, BadEntry>;
  form?: string;
  labels?: string[];
  un?: boolean;
  pos?: boolean;
  work?: WorkSource;
  // mc & tap
  right?: McSide;
  wrongs?: McWrong[];
  // tap & flaw
  expr?: string;
  wrong?: Record<string, BadEntry> | number;
  // flaw
  lines?: string[];
  fix?: string;
  tag?: string;
  // order
  items?: string[];
  extra?: string[];
  // match
  pairs?: [McSide, McSide][];
  // signs
  points?: string[];
  rows?: [string, string | GenCall, string | GenCall][];
  // numline
  sets?: [number | string | null, number | string | null, string][];
  lo?: number;
  hi?: number;
  // graph
  plot?: PlotSpec;
  task?: Record<string, unknown>;
  // common optional
  fig?: FigSpec;
  viz?: PlotSpec;
  steps?: StepSource[];
  hints?: string[];
  msg?: string;
  params?: Record<string, unknown>;
  let?: Record<string, unknown>;
  where?: string;
  first?: Record<string, unknown>;
}

export interface QuestionsDoc {
  owner: string;
  questions: QuestionTemplate[];
}

export interface StudioStatus {
  ok: boolean;
  contentDir: string;
  hasCurriculum: boolean;
  hasCli: boolean;
  gitBranch: string;
  changedFiles: string[];
  lessonIds?: string[];
  questionIds?: string[];
}

export interface SkillBundle {
  owner: string;
  kind: "skill" | "combo" | "exam";
  meta: CurriculumNode | CurriculumCombo | CurriculumExam;
  lesson: LessonSource | null;
  questions: QuestionsDoc;
}

export interface PreviewResponse {
  ok: boolean;
  errors?: (string | { file?: string; owner?: string; path?: string; message: string })[];
  question?: Question;
  lesson?: Lesson;
}

export interface SelfCheckItem {
  label: string;
  ok: boolean;
  detail: string;
}

export interface TestAnswerResponse {
  ok: boolean;
  verdict?: Verdict | KindVerdict;
  lineVerdict?: LineVerdict;
  checks?: SelfCheckItem[];
}

export interface ValidationIssue {
  file?: string;
  owner?: string;
  path?: string;
  message: string;
}

export interface ValidateStats {
  concepts?: number;
  skills?: number;
  atomicSkills?: number;
  basics?: number;
  [key: string]: number | string | undefined;
}

export interface ValidateResponse {
  ok: boolean;
  errors: ValidationIssue[];
  warnings?: ValidationIssue[];
  stats?: ValidateStats;
  coverage?: Record<string, unknown>;
}

export interface GitDiffResponse {
  ok: boolean;
  files: { status: string; path: string }[];
  diff: string;
  truncated?: boolean;
}

export interface GitCommitResponse {
  ok: boolean;
  sha: string;
  summary: string;
}

export interface BuildStepResult {
  name: string;
  ok: boolean;
  durationMs: number;
  stdout: string;
  stderr: string;
}

export interface BuildResponse {
  ok: boolean;
  steps: BuildStepResult[];
}

export interface GeneratorEntry {
  name: string;
  doc: string;
  params: { name: string; default?: unknown; annotation?: string }[] | string[];
}

export interface GeneratorsResponse {
  figures: GeneratorEntry[];
  helpers: GeneratorEntry[];
}

export class StudioApiError extends Error {
  status: number;
  data: Record<string, unknown>;
  constructor(status: number, message: string, data: Record<string, unknown> = {}) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function req<T>(path: string, method: "GET" | "POST" | "PUT" | "DELETE" = "GET", body?: unknown): Promise<T> {
  const isMut = method !== "GET";
  const headers: Record<string, string> = { accept: "application/json" };
  if (isMut) headers["content-type"] = "application/json";
  const res = await fetch(`./api/studio${path}`, {
    method,
    cache: "no-store",
    headers,
    ...(isMut && body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try { data = JSON.parse(text) as Record<string, unknown>; } catch { data = { error: text }; }
  }
  if (!res.ok) {
    throw new StudioApiError(res.status, String(data.error ?? `HTTP ${res.status}`), data);
  }
  return data as unknown as T;
}

export const studioApi = {
  status: () => req<StudioStatus>("/status"),
  getCurriculum: () => req<CurriculumDoc>("/curriculum"),
  putCurriculum: (doc: CurriculumDoc) => req<{ ok: boolean }>("/curriculum", "PUT", doc),
  getSkill: (id: string) => req<SkillBundle>(`/skill/${encodeURIComponent(id)}`),
  putSkill: (id: string, payload: { lesson?: LessonSource | null; deleteLesson?: boolean; questions?: QuestionsDoc }) =>
    req<{ ok: boolean; written: string[] }>(`/skill/${encodeURIComponent(id)}`, "PUT", payload),
  createSkill: (payload: {
    kind: "skill" | "combo" | "exam";
    meta: CurriculumNode | CurriculumCombo | CurriculumExam;
    lesson?: LessonSource | null;
    questions?: QuestionTemplate[];
  }) => req<{ ok: boolean; owner: string; kind: string }>("/skill", "POST", payload),
  deleteSkill: (id: string) => req<{ ok: boolean; deleted: string }>(`/skill/${encodeURIComponent(id)}`, "DELETE"),
  preview: (payload: { owner: string; question?: QuestionTemplate; lesson?: LessonSource; variants?: number }) =>
    req<PreviewResponse>("/preview", "POST", payload),
  testAnswer: (payload: {
    kind: QKind;
    variant: Variant;
    typed?: string | string[];
    lines?: Line[];
    lineIndex?: number;
    value?: unknown;
    selfCheck?: boolean;
  }) => req<TestAnswerResponse>("/test-answer", "POST", payload),
  validate: () => req<ValidateResponse>("/validate", "POST", {}),
  gitDiff: () => req<GitDiffResponse>("/git/diff"),
  gitCommit: (message: string) => req<GitCommitResponse>("/git/commit", "POST", { message }),
  build: (payload: { skillId?: string; runTests?: boolean; runWebBuild?: boolean }) =>
    req<BuildResponse>("/build", "POST", payload),
  generators: () => req<GeneratorsResponse>("/generators"),
};

/** Safe SVG data URL for rendering local server-generated figures without raw innerHTML. */
export function svgDataUrl(svgMarkup: string): string {
  const s = svgMarkup.trim();
  const withXmlns = s.includes("xmlns=") ? s : s.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(withXmlns)}`;
}
