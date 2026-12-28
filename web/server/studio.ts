// Dev-only local Content Studio API middleware and Vite plugin.
// Reads/writes source JSON under content/ and invokes content/studio_cli.py & content/build.py.
// Mounted ONLY in Vite's configureServer (apply: "serve"); never bundled into production or Cloudflare Worker.
import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, lstat, readdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import { dirname, join, resolve, sep } from "node:path";
import type { Connect, Plugin } from "vite";
import type { ChoiceVariant, FlawVariant, GraphVariant, LineVariant, MatchVariant, OrderVariant, SignsVariant, TapVariant, Variant } from "../src/data.ts";
import type { QKind } from "../src/engine.ts";
import { checkKind } from "../src/kinds/check.ts";
import { checkLine, type Line } from "../src/lines.ts";
import { check, equal, evaluate, parse, type Ast, type InputVariant } from "../src/math.ts";

export interface StudioOptions {
  contentDir?: string;
  webDir?: string;
  repoRoot?: string;
  pythonBin?: string;
}

export interface CurriculumStrand { id: string; title: string; en: string }
export interface CurriculumGate { id: string; title: string; en: string }
export type NodeKind = "concept" | "skill";
export interface AutoConfig {
  secs: number;
  qs?: string[] | null;
  group?: string;
  grid?: [number, number];
  probe?: boolean;
}
export interface CurriculumNode {
  id: string; kind: NodeKind; strand: string; title: string; en: string;
  description?: string; req: string[]; lv: number; conf: string[]; topic: string;
  auto?: AutoConfig;
}
export interface CurriculumCombo { id: string; uses: string[] }
export interface CurriculumExam { id: string; topics: string[]; uses: string[]; pts: number }
export interface CurriculumQuiz {
  id: string; title: string; en: string; min: number;
  items: string[]; topics: string[]; kind: "kuis" | "uts" | "uas";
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

const PREFIX = "/api/studio";
const ID_RE = /^[a-z][a-z0-9_]{1,60}$/;
const RESERVED_ID_RE = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
const HOST_RE = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::(\d{1,5}))?$/;
const CONTROL_RE = /[\x00-\x1f\x7f]/;
const MUTATING = new Set(["POST", "PUT", "DELETE", "PATCH"]);
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const VALID_KINDS = new Set<QKind>(["input", "mc", "tap", "flaw", "order", "match", "signs", "numline", "graph"]);
const VALID_QUIZ_KINDS = new Set(["kuis", "uts", "uas"]);
const MAX_BODY_BYTES = 2 * 1024 * 1024;
const MAX_DIFF_BYTES = 500 * 1024;
const MAX_OUT_CHARS = 32_000;

class HttpError extends Error {
  status: number;
  extra?: Record<string, unknown>;
  constructor(status: number, message: string, extra?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader("cache-control", "no-store");
  res.setHeader("x-content-type-options", "nosniff");
  res.setHeader("x-frame-options", "DENY");
  res.setHeader("referrer-policy", "no-referrer");
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

function validHost(host: string | undefined): boolean {
  if (!host) return false;
  const m = HOST_RE.exec(host);
  if (!m) return false;
  if (m[1] !== undefined) {
    const port = Number(m[1]);
    if (!Number.isInteger(port) || port < 1 || port > 65535) return false;
  }
  return true;
}

function assertSecurity(req: IncomingMessage): void {
  const host = req.headers.host;
  if (!validHost(host)) throw new HttpError(403, "Forbidden host");

  const secFetchSite = String(req.headers["sec-fetch-site"] ?? "").toLowerCase();
  if (secFetchSite === "cross-site") throw new HttpError(403, "Cross-site requests are forbidden");

  const method = (req.method ?? "GET").toUpperCase();
  const origin = req.headers.origin;
  const expectedOrigin = `http://${host}`;

  if (MUTATING.has(method)) {
    if (origin !== expectedOrigin) throw new HttpError(403, "Origin mismatch");
    const ct = req.headers["content-type"]?.split(";")[0].trim().toLowerCase();
    if (ct !== "application/json") throw new HttpError(403, "Content-Type must be application/json");
  } else if (origin !== undefined && origin !== expectedOrigin) {
    throw new HttpError(403, "Origin mismatch");
  }
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function assertNoForbiddenKeys(v: unknown): void {
  if (Array.isArray(v)) {
    for (const item of v) assertNoForbiddenKeys(item);
    return;
  }
  if (v && typeof v === "object") {
    for (const k of Object.getOwnPropertyNames(v)) {
      if (FORBIDDEN_KEYS.has(k)) throw new HttpError(400, `Forbidden property key: ${k}`);
      assertNoForbiddenKeys((v as Record<string, unknown>)[k]);
    }
  }
}

async function readJsonBody(req: IncomingMessage, allowEmpty = false): Promise<unknown> {
  const cl = req.headers["content-length"];
  if (typeof cl === "string" && /^\d+$/.test(cl.trim()) && Number(cl.trim()) > MAX_BODY_BYTES) {
    throw new HttpError(413, "Request body exceeds 2 MB limit");
  }
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_BODY_BYTES) throw new HttpError(413, "Request body exceeds 2 MB limit");
    chunks.push(buf);
  }
  let raw: string;
  try {
    raw = new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks));
  } catch {
    throw new HttpError(400, "Invalid UTF-8 payload");
  }
  if (!raw.trim()) {
    if (allowEmpty) return {};
    throw new HttpError(400, "Empty JSON body");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw, (key, value) => {
      if (FORBIDDEN_KEYS.has(key)) throw new HttpError(400, `Forbidden property key: ${key}`);
      return value;
    });
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(400, "Invalid JSON payload");
  }
  assertNoForbiddenKeys(parsed);
  return parsed;
}

function assertValidId(id: string, label = "id"): string {
  if (!ID_RE.test(id) || RESERVED_ID_RE.test(id)) throw new HttpError(400, `Invalid ${label}: must match ${ID_RE.source} and not be a reserved name`);
  return id;
}

async function assertNotSymlink(pathToCheck: string): Promise<void> {
  try {
    const st = await lstat(pathToCheck);
    if (st.isSymbolicLink()) throw new HttpError(400, "Symlinks are not allowed");
  } catch (e: unknown) {
    if ((e as NodeJS.ErrnoException)?.code === "ENOENT") return;
    throw e;
  }
}

function safeChild(allowedDir: string, relativePath: string): string {
  const base = resolve(allowedDir);
  const target = resolve(base, relativePath);
  if (!target.startsWith(base + sep)) throw new HttpError(400, "Path escapes allowed directory");
  return target;
}

async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
  await assertNotSymlink(dirname(filePath));
  await assertNotSymlink(filePath);
  await mkdir(dirname(filePath), { recursive: true });
  await assertNotSymlink(dirname(filePath));
  const tmp = `${filePath}.${randomBytes(8).toString("hex")}.tmp`;
  const text = `${JSON.stringify(data, null, 2)}\n`;
  try {
    await writeFile(tmp, text, "utf8");
    await rename(tmp, filePath);
  } catch (err) {
    await unlink(tmp).catch(() => {});
    throw err;
  }
}

async function readJsonFile<T>(filePath: string): Promise<T | null> {
  try {
    await assertNotSymlink(dirname(filePath));
    await assertNotSymlink(filePath);
    const raw = await readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch (e: unknown) {
    if ((e as NodeJS.ErrnoException)?.code === "ENOENT") return null;
    throw e;
  }
}

interface ExecResult {
  ok: boolean;
  code: number | null;
  stdout: string;
  stderr: string;
  durationMs: number;
}

function truncateTail(s: string, max = MAX_OUT_CHARS): string {
  if (s.length <= max) return s;
  return `... (truncated ${s.length - max} chars)\n${s.slice(-max)}`;
}

function runExecFile(
  bin: string,
  args: string[],
  opts: { cwd: string; timeout: number; stdin?: string; maxBuffer?: number },
): Promise<ExecResult> {
  const started = Date.now();
  return new Promise((done) => {
    const child = execFile(
      bin,
      args,
      {
        cwd: opts.cwd,
        timeout: opts.timeout,
        maxBuffer: opts.maxBuffer ?? 16 * 1024 * 1024,
        windowsHide: true,
        env: { ...process.env, PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1" },
      },
      (err, stdout, stderr) => {
        const durationMs = Date.now() - started;
        if (!err) {
          done({ ok: true, code: 0, stdout: String(stdout ?? ""), stderr: String(stderr ?? ""), durationMs });
          return;
        }
        const code = typeof (err as { code?: unknown }).code === "number" ? (err as { code: number }).code : null;
        done({
          ok: false,
          code,
          stdout: String(stdout ?? ""),
          stderr: String(stderr ?? "") || err.message,
          durationMs,
        });
      },
    );
    if (opts.stdin !== undefined) {
      child.stdin?.on("error", () => {});
      child.stdin?.end(opts.stdin, "utf8");
    }
  });
}

function parseCliJson(res: ExecResult, action: string): unknown {
  if (!res.stdout.trim()) {
    throw new HttpError(500, `CLI ${action} returned empty output`, { stderr: truncateTail(res.stderr) });
  }
  try {
    return JSON.parse(res.stdout);
  } catch {
    throw new HttpError(500, `CLI ${action} returned invalid JSON`, {
      stdout: truncateTail(res.stdout),
      stderr: truncateTail(res.stderr),
    });
  }
}

export function validateCurriculum(doc: unknown): string[] {
  const errs: string[] = [];
  if (!isPlainObject(doc)) return ["Curriculum must be a JSON object"];
  if (doc.version !== 2) {
    errs.push("version must be 2");
  }
  if ("basics" in doc && doc.basics !== undefined) {
    errs.push("Legacy top-level 'basics' is removed in version 2; use node kind='skill' with 'auto'");
  }
  for (const key of ["strands", "gates", "nodes", "combos", "exams", "quizzes"] as const) {
    if (!Array.isArray(doc[key])) errs.push(`${key} must be an array`);
  }
  if (errs.length) return errs;

  const strands = doc.strands as unknown[];
  const gates = doc.gates as unknown[];
  const nodes = doc.nodes as unknown[];
  const combos = doc.combos as unknown[];
  const exams = doc.exams as unknown[];
  const quizzes = doc.quizzes as unknown[];

  const strandIds = new Set<string>();
  for (let i = 0; i < strands.length; i++) {
    const s = strands[i];
    if (!isPlainObject(s) || typeof s.id !== "string" || !s.id.trim() || typeof s.title !== "string" || typeof s.en !== "string") {
      errs.push(`strands[${i}] must have string id, title, en`);
      continue;
    }
    if (strandIds.has(s.id)) errs.push(`Duplicate strand id: ${s.id}`);
    strandIds.add(s.id);
  }

  const gateIds = new Set<string>();
  for (let i = 0; i < gates.length; i++) {
    const g = gates[i];
    if (!isPlainObject(g) || typeof g.id !== "string" || !g.id.trim() || typeof g.title !== "string" || typeof g.en !== "string") {
      errs.push(`gates[${i}] must have string id, title, en`);
      continue;
    }
    if (gateIds.has(g.id)) errs.push(`Duplicate gate id: ${g.id}`);
    gateIds.add(g.id);
  }

  const nodeIds = new Set<string>();
  const ownerIds = new Set<string>();
  const nodeMap = new Map<string, CurriculumNode>();

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (!isPlainObject(n) || typeof n.id !== "string") {
      errs.push(`nodes[${i}] must be an object with string id`);
      continue;
    }
    if (!ID_RE.test(n.id) || RESERVED_ID_RE.test(n.id)) errs.push(`nodes[${i}].id '${n.id}' is invalid`);
    if (ownerIds.has(n.id)) errs.push(`Duplicate owner id: ${n.id}`);
    nodeIds.add(n.id);
    ownerIds.add(n.id);

    if (n.kind !== "concept" && n.kind !== "skill") {
      errs.push(`nodes[${i}] (${n.id}): kind must be 'concept' or 'skill'`);
    } else if (n.kind === "concept") {
      if ("auto" in n && n.auto !== undefined) {
        errs.push(`nodes[${i}] (${n.id}): concept nodes must not define 'auto'`);
      }
    } else {
      if (!isPlainObject(n.auto)) {
        errs.push(`nodes[${i}] (${n.id}): skill nodes require an 'auto' object`);
      } else {
        const auto = n.auto;
        if (typeof auto.secs !== "number" || !Number.isFinite(auto.secs) || auto.secs <= 0) {
          errs.push(`nodes[${i}] (${n.id}): auto.secs must be a positive finite number`);
        }
        if (auto.qs !== undefined && auto.qs !== null) {
          if (!Array.isArray(auto.qs) || auto.qs.length === 0 || !auto.qs.every((q) => typeof q === "string" && q.trim().length > 0)) {
            errs.push(`nodes[${i}] (${n.id}): auto.qs must be null or a non-empty string array`);
          }
        }
        if (auto.group !== undefined) {
          if (typeof auto.group !== "string" || !auto.group.trim()) {
            errs.push(`nodes[${i}] (${n.id}): auto.group must be a non-empty string`);
          }
        }
        if (auto.grid !== undefined) {
          if (
            !Array.isArray(auto.grid) ||
            auto.grid.length !== 2 ||
            !auto.grid.every((v) => typeof v === "number" && Number.isInteger(v) && v >= 1)
          ) {
            errs.push(`nodes[${i}] (${n.id}): auto.grid must be [row, col] positive integers`);
          }
        }
        if (auto.probe !== undefined && typeof auto.probe !== "boolean") {
          errs.push(`nodes[${i}] (${n.id}): auto.probe must be a boolean`);
        }
      }
    }

    if (typeof n.strand !== "string" || !strandIds.has(n.strand)) errs.push(`nodes[${i}] (${n.id}): unknown strand '${String(n.strand)}'`);
    if (typeof n.topic !== "string" || !gateIds.has(n.topic)) errs.push(`nodes[${i}] (${n.id}): unknown topic '${String(n.topic)}'`);
    if (typeof n.title !== "string" || !n.title.trim()) errs.push(`nodes[${i}] (${n.id}): title is required`);
    if (typeof n.en !== "string") errs.push(`nodes[${i}] (${n.id}): en must be a string`);
    if (n.description !== undefined && typeof n.description !== "string") errs.push(`nodes[${i}] (${n.id}): description must be a string`);
    if (typeof n.lv !== "number" || !Number.isFinite(n.lv)) errs.push(`nodes[${i}] (${n.id}): lv must be a finite number`);
    if (!Array.isArray(n.req) || !n.req.every((r) => typeof r === "string")) errs.push(`nodes[${i}] (${n.id}): req must be a string array`);
    if (!Array.isArray(n.conf) || !n.conf.every((c) => typeof c === "string")) errs.push(`nodes[${i}] (${n.id}): conf must be a string array`);
    if (Array.isArray(n.req) && Array.isArray(n.conf)) nodeMap.set(n.id, n as unknown as CurriculumNode);
  }

  // Validate node req/conf/auto.group references and check for prerequisite & group cycles.
  for (const [id, n] of nodeMap) {
    for (const r of n.req) {
      if (r === id) errs.push(`Node '${id}' cannot require itself`);
      else if (!nodeIds.has(r)) errs.push(`Node '${id}' references unknown prerequisite '${r}'`);
    }
    for (const c of n.conf) {
      if (c === id) errs.push(`Node '${id}' cannot list itself in conf`);
      else if (!nodeIds.has(c)) errs.push(`Node '${id}' references unknown confusable '${c}'`);
    }
    const group = n.kind === "skill" && isPlainObject(n.auto) && typeof n.auto.group === "string" ? n.auto.group : undefined;
    if (group !== undefined && group.trim()) {
      if (group === id) errs.push(`Node '${id}' cannot reference itself in auto.group`);
      else if (!nodeIds.has(group)) errs.push(`Node '${id}' references unknown auto.group '${group}'`);
    }
  }

  const groupColor = new Map<string, 0 | 1 | 2>();
  const groupStack: string[] = [];
  const dfsGroup = (id: string) => {
    groupColor.set(id, 1);
    groupStack.push(id);
    const n = nodeMap.get(id);
    const parent = n?.kind === "skill" && isPlainObject(n.auto) && typeof n.auto.group === "string" ? n.auto.group : undefined;
    if (parent && parent !== id && nodeMap.has(parent)) {
      const st = groupColor.get(parent) ?? 0;
      if (st === 1) {
        const start = groupStack.indexOf(parent);
        errs.push(`auto.group cycle detected: ${[...groupStack.slice(start), parent].join(" -> ")}`);
      } else if (st === 0) {
        dfsGroup(parent);
      }
    }
    groupStack.pop();
    groupColor.set(id, 2);
  };
  for (const id of nodeMap.keys()) if ((groupColor.get(id) ?? 0) === 0) dfsGroup(id);

  const color = new Map<string, 0 | 1 | 2>();
  const stack: string[] = [];
  const dfs = (id: string) => {
    color.set(id, 1);
    stack.push(id);
    for (const r of nodeMap.get(id)?.req ?? []) {
      if (!nodeMap.has(r)) continue;
      const st = color.get(r) ?? 0;
      if (st === 1) {
        const start = stack.indexOf(r);
        errs.push(`Prerequisite cycle detected: ${[...stack.slice(start), r].join(" -> ")}`);
      } else if (st === 0) {
        dfs(r);
      }
    }
    stack.pop();
    color.set(id, 2);
  };
  for (const id of nodeMap.keys()) if ((color.get(id) ?? 0) === 0) dfs(id);

  for (let i = 0; i < combos.length; i++) {
    const c = combos[i];
    if (!isPlainObject(c) || typeof c.id !== "string") {
      errs.push(`combos[${i}] must have string id`);
      continue;
    }
    if (!ID_RE.test(c.id) || RESERVED_ID_RE.test(c.id)) errs.push(`combos[${i}].id '${c.id}' is invalid`);
    if (ownerIds.has(c.id)) errs.push(`Duplicate owner id: ${c.id}`);
    ownerIds.add(c.id);
    if (!Array.isArray(c.uses) || !c.uses.every((u) => typeof u === "string")) {
      errs.push(`combos[${i}] (${c.id}): uses must be a string array`);
    } else {
      for (const u of c.uses) if (!nodeIds.has(u)) errs.push(`Combo '${c.id}' references unknown skill '${u}'`);
    }
  }

  for (let i = 0; i < exams.length; i++) {
    const x = exams[i];
    if (!isPlainObject(x) || typeof x.id !== "string") {
      errs.push(`exams[${i}] must have string id`);
      continue;
    }
    if (!ID_RE.test(x.id) || RESERVED_ID_RE.test(x.id)) errs.push(`exams[${i}].id '${x.id}' is invalid`);
    if (ownerIds.has(x.id)) errs.push(`Duplicate owner id: ${x.id}`);
    ownerIds.add(x.id);
    if (!Array.isArray(x.topics) || !x.topics.every((t) => typeof t === "string")) {
      errs.push(`exams[${i}] (${x.id}): topics must be a string array`);
    } else {
      for (const t of x.topics) if (!gateIds.has(t)) errs.push(`Exam '${x.id}' references unknown topic '${t}'`);
    }
    if (!Array.isArray(x.uses) || !x.uses.every((u) => typeof u === "string")) {
      errs.push(`exams[${i}] (${x.id}): uses must be a string array`);
    } else {
      for (const u of x.uses) if (!nodeIds.has(u)) errs.push(`Exam '${x.id}' references unknown skill '${u}'`);
    }
    if (typeof x.pts !== "number" || !Number.isFinite(x.pts) || x.pts <= 0) {
      errs.push(`exams[${i}] (${x.id}): pts must be a positive number`);
    }
  }

  const quizIds = new Set<string>();
  for (let i = 0; i < quizzes.length; i++) {
    const q = quizzes[i];
    if (!isPlainObject(q) || typeof q.id !== "string" || !q.id.trim()) {
      errs.push(`quizzes[${i}] must have string id`);
      continue;
    }
    if (quizIds.has(q.id)) errs.push(`Duplicate quiz id: ${q.id}`);
    quizIds.add(q.id);
    if (typeof q.title !== "string" || typeof q.en !== "string") errs.push(`quizzes[${i}] (${q.id}): title and en must be strings`);
    if (typeof q.min !== "number" || !Number.isFinite(q.min) || q.min <= 0) errs.push(`quizzes[${i}] (${q.id}): min must be positive`);
    if (typeof q.kind !== "string" || !VALID_QUIZ_KINDS.has(q.kind)) errs.push(`quizzes[${i}] (${q.id}): invalid kind '${String(q.kind)}'`);
    if (!Array.isArray(q.topics) || !q.topics.every((t) => typeof t === "string")) {
      errs.push(`quizzes[${i}] (${q.id}): topics must be a string array`);
    } else {
      for (const t of q.topics) if (!gateIds.has(t)) errs.push(`Quiz '${q.id}' references unknown topic '${t}'`);
    }
    if (!Array.isArray(q.items) || !q.items.every((it) => typeof it === "string")) {
      errs.push(`quizzes[${i}] (${q.id}): items must be a string array`);
    } else {
      for (const it of q.items) {
        const base = it.includes(".") ? it.split(".")[0] : it;
        if (!ownerIds.has(base)) errs.push(`Quiz '${q.id}' item '${it}' references unknown owner '${base}'`);
      }
    }
  }

  return errs;
}

function validateLessonPayload(lesson: unknown, ownerId: string): Record<string, unknown> {
  if (!isPlainObject(lesson)) throw new HttpError(400, "Lesson must be an object");
  if (typeof lesson.idea !== "string") throw new HttpError(400, "Lesson.idea must be a string");
  if (lesson.rule !== undefined && typeof lesson.rule !== "string") throw new HttpError(400, "Lesson.rule must be a string");
  if (lesson.trap !== undefined && typeof lesson.trap !== "string") throw new HttpError(400, "Lesson.trap must be a string");
  if (lesson.ex !== undefined && (typeof lesson.ex !== "number" || !Number.isInteger(lesson.ex) || lesson.ex < 1)) {
    throw new HttpError(400, "Lesson.ex must be a positive integer");
  }
  return { ...lesson, skill: ownerId, ex: lesson.ex ?? 1 };
}

function validateQuestionsPayload(payload: unknown, ownerId: string): { owner: string; questions: Record<string, unknown>[] } {
  const list = Array.isArray(payload) ? payload : isPlainObject(payload) ? payload.questions : null;
  if (!Array.isArray(list)) throw new HttpError(400, "questions must be an array or { owner, questions }");
  for (let i = 0; i < list.length; i++) {
    const q = list[i];
    if (!isPlainObject(q)) throw new HttpError(400, `questions[${i}] must be an object`);
    if (typeof q.kind !== "string" || !VALID_KINDS.has(q.kind as QKind)) {
      throw new HttpError(400, `questions[${i}].kind is invalid`);
    }
    if (typeof q.prompt !== "string") throw new HttpError(400, `questions[${i}].prompt must be a string`);
  }
  return { owner: ownerId, questions: list as Record<string, unknown>[] };
}

interface SelfCheckItem {
  label: string;
  ok: boolean;
  detail: string;
}

function parseMathOption(opt: string): Ast | null {
  const m = opt.match(/^\$([^$=<>]+)\$$/);
  if (!m || /infty|varnothing|pm|cup|cap|,(?!\})/.test(m[1])) return null;
  try { return parse(m[1]); } catch { return null; }
}

function runSelfCheck(kind: QKind, variant: Variant): SelfCheckItem[] {
  const checks: SelfCheckItem[] = [];
  if (kind === "input") {
    const v = variant as InputVariant;
    const typed = v.form === "decimal"
      ? v.a.map((a) => {
          try { return String(evaluate(parse(a), {})).replace(".", ","); } catch { return a; }
        })
      : v.a;
    const keyRes = check(v, typed);
    checks.push({
      label: `Key (${v.a.join(", ")})`,
      ok: keyRes.kind === "right",
      detail: keyRes.kind === "right" ? "Accepted as right" : `Unexpected verdict: ${JSON.stringify(keyRes)}`,
    });
    for (const [w, tag, msg] of v.bad ?? []) {
      const probe = v.a.length > 1 ? [w, ...v.a.slice(1)] : [w];
      const badRes = check({ ...v, form: "any" }, probe);
      const ok = badRes.kind === "wrong";
      checks.push({
        label: `Mistake (${w})`,
        ok,
        detail: ok
          ? `Rejected as wrong${badRes.tag ? ` [tag: ${badRes.tag}]` : ""}${tag && badRes.tag !== tag ? ` (expected tag ${tag})` : ""}${msg && !badRes.msg ? " (msg missing)" : ""}`
          : `Expected wrong, got ${JSON.stringify(badRes)}`,
      });
    }
    return checks;
  }

  switch (kind) {
    case "mc": {
      const v = variant as ChoiceVariant;
      const opts = Array.isArray(v.o) ? v.o : [];
      const distinct = new Set(opts).size === opts.length;
      checks.push({ label: "Distinct options", ok: opts.length >= 2 && distinct, detail: `${opts.length} options, ${new Set(opts).size} unique` });
      const r0 = checkKind("mc", v, 0);
      checks.push({ label: "Correct option [0]", ok: r0.out === "right", detail: r0.out });
      const rightAst = opts[0] ? parseMathOption(opts[0]) : null;
      for (let i = 1; i < opts.length; i++) {
        const ri = checkKind("mc", v, i);
        const wi = parseMathOption(opts[i]);
        const dupVal = !!(rightAst && wi && equal(rightAst, wi));
        checks.push({
          label: `Distractor [${i}]`,
          ok: ri.out === "wrong" && !dupVal,
          detail: dupVal ? "Mathematically equal to right option!" : `${ri.out}${ri.tag ? ` [${ri.tag}]` : ""}`,
        });
      }
      break;
    }
    case "tap": {
      const v = variant as TapVariant;
      const rOk = checkKind("tap", v, v.ok);
      const rEmpty = checkKind("tap", v, []);
      checks.push({ label: "All target parts", ok: v.ok.length > 0 && rOk.out === "right", detail: rOk.out });
      checks.push({ label: "Empty selection rejected", ok: rEmpty.out === "wrong", detail: rEmpty.out });
      break;
    }
    case "flaw": {
      const v = variant as FlawVariant;
      const inRange = Number.isInteger(v.ok) && v.ok >= 0 && v.ok < v.lines.length;
      const rOk = checkKind("flaw", v, v.ok);
      checks.push({ label: `Flaw line [${v.ok}]`, ok: inRange && rOk.out === "right", detail: rOk.out });
      const other = v.ok === 0 ? 1 : 0;
      if (other < v.lines.length) {
        const rOther = checkKind("flaw", v, other);
        checks.push({ label: `Other line [${other}] rejected`, ok: rOther.out === "wrong", detail: rOther.out });
      }
      break;
    }
    case "order": {
      const v = variant as OrderVariant;
      const seq = v.items.map((_, i) => i);
      const rOk = checkKind("order", v, seq);
      checks.push({ label: "Correct order", ok: v.items.length >= 2 && rOk.out === "right", detail: rOk.out });
      const rShort = checkKind("order", v, seq.slice(0, -1));
      checks.push({ label: "Incomplete order rejected", ok: rShort.out === "wrong", detail: rShort.out });
      break;
    }
    case "match": {
      const v = variant as MatchVariant;
      const seq = v.l.map((_, i) => i);
      const rOk = checkKind("match", v, seq);
      checks.push({ label: "All pairs matched", ok: v.l.length >= 2 && v.r.length >= v.l.length && rOk.out === "right", detail: rOk.out });
      break;
    }
    case "signs": {
      const v = variant as SignsVariant;
      const rOk = checkKind("signs", v, v.rows.map((r) => ({ s: r.s, z: r.z })));
      checks.push({ label: "Sign table key", ok: v.rows.length >= 1 && rOk.out === "right", detail: rOk.out });
      break;
    }
    case "numline": {
      const v = variant as LineVariant;
      const rOk = checkKind("numline", v, v.ok);
      checks.push({ label: "Interval solution", ok: v.lo < v.hi && rOk.out === "right", detail: rOk.out });
      break;
    }
    case "graph": {
      const v = variant as GraphVariant;
      const expected = v.task.t === "point" ? [v.task.x, v.task.y] : v.task.ok;
      const rOk = checkKind("graph", v, expected);
      checks.push({ label: `Graph task (${v.task.t})`, ok: rOk.out === "right", detail: rOk.out });
      break;
    }
  }
  return checks;
}

function findOwner(cur: CurriculumDoc, id: string): { kind: "skill" | "combo" | "exam"; meta: CurriculumNode | CurriculumCombo | CurriculumExam } | null {
  const node = cur.nodes.find((n) => n.id === id);
  if (node) return { kind: "skill", meta: node };
  const combo = cur.combos.find((c) => c.id === id);
  if (combo) return { kind: "combo", meta: combo };
  const exam = cur.exams.find((x) => x.id === id);
  if (exam) return { kind: "exam", meta: exam };
  return null;
}

function findDependents(cur: CurriculumDoc, id: string) {
  const req = cur.nodes.filter((n) => n.id !== id && n.req.includes(id)).map((n) => n.id);
  const conf = cur.nodes.filter((n) => n.id !== id && n.conf.includes(id)).map((n) => n.id);
  const children = cur.nodes.filter((n) => n.id !== id && n.auto?.group === id).map((n) => n.id);
  const combos = cur.combos.filter((c) => c.uses.includes(id)).map((c) => c.id);
  const exams = cur.exams.filter((x) => x.uses.includes(id)).map((x) => x.id);
  const quizzes = cur.quizzes.filter((q) => q.items.some((it) => it === id || it.split(".")[0] === id)).map((q) => q.id);
  const total = req.length + conf.length + children.length + combos.length + exams.length + quizzes.length;
  return { total, req, conf, children, combos, exams, quizzes };
}

async function listJsonIds(dir: string): Promise<string[]> {
  try {
    const entries = await readdir(dir);
    return entries.filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).sort();
  } catch (e: unknown) {
    if ((e as NodeJS.ErrnoException)?.code === "ENOENT") return [];
    throw e;
  }
}

export function createStudioHandler(options: StudioOptions = {}): Connect.NextHandleFunction {
  const webDir = resolve(options.webDir ?? resolve(import.meta.dirname, ".."));
  const repoRoot = resolve(options.repoRoot ?? resolve(webDir, ".."));
  const contentDir = resolve(options.contentDir ?? resolve(repoRoot, "content"));
  const pythonBin = options.pythonBin ?? "python";

  const curriculumPath = () => safeChild(contentDir, "curriculum.json");
  const lessonsDir = () => safeChild(contentDir, "lessons");
  const questionsDir = () => safeChild(contentDir, "questions");
  const lessonPath = (id: string) => safeChild(lessonsDir(), `${assertValidId(id, "skill id")}.json`);
  const questionPath = (id: string) => safeChild(questionsDir(), `${assertValidId(id, "owner id")}.json`);
  const cliPath = () => safeChild(contentDir, "studio_cli.py");
  const buildPath = () => safeChild(contentDir, "build.py");

  let writeQueue: Promise<unknown> = Promise.resolve();
  const serialized = <T>(fn: () => Promise<T>): Promise<T> => {
    const next = writeQueue.then(fn, fn);
    writeQueue = next.catch(() => {});
    return next;
  };

  async function requireCurriculum(): Promise<CurriculumDoc> {
    const cur = await readJsonFile<CurriculumDoc>(curriculumPath());
    if (!cur) throw new HttpError(404, "content/curriculum.json not found");
    return cur;
  }

  return async (req: IncomingMessage, res: ServerResponse, next) => {
    const rawUrl = req.url ?? "";
    const qIdx = rawUrl.indexOf("?");
    const pathname = qIdx >= 0 ? rawUrl.slice(0, qIdx) : rawUrl;
    if (pathname !== PREFIX && !pathname.startsWith(`${PREFIX}/`)) {
      next();
      return;
    }

    try {
      assertSecurity(req);
      const method = (req.method ?? "GET").toUpperCase();
      const sub = pathname.slice(PREFIX.length);

      // GET /api/studio/status
      if (method === "GET" && sub === "/status") {
        const hasCurriculum = existsSync(curriculumPath());
        const hasCli = existsSync(cliPath());
        const [branchRes, statusRes, lessonIds, questionIds] = await Promise.all([
          runExecFile("git", ["rev-parse", "--abbrev-ref", "HEAD"], { cwd: repoRoot, timeout: 10_000 }),
          runExecFile("git", ["status", "--porcelain", "--", "content"], { cwd: repoRoot, timeout: 10_000 }),
          listJsonIds(lessonsDir()),
          listJsonIds(questionsDir()),
        ]);
        const gitBranch = branchRes.ok ? branchRes.stdout.trim() : "";
        const changedFiles = statusRes.ok
          ? statusRes.stdout.split(/\r?\n/).filter((l) => l.trim().length > 0).map((l) => l.slice(3).trim())
          : [];
        sendJson(res, 200, { ok: true, contentDir, hasCurriculum, hasCli, gitBranch, changedFiles, lessonIds, questionIds });
        return;
      }

      // GET /api/studio/curriculum
      if (method === "GET" && sub === "/curriculum") {
        const cur = await requireCurriculum();
        sendJson(res, 200, cur);
        return;
      }

      // PUT /api/studio/curriculum
      if (method === "PUT" && sub === "/curriculum") {
        const body = await readJsonBody(req);
        const errors = validateCurriculum(body);
        if (errors.length) throw new HttpError(400, errors[0], { errors });
        await serialized(() => writeJsonAtomic(curriculumPath(), body));
        sendJson(res, 200, { ok: true });
        return;
      }

      // POST /api/studio/skill
      if (method === "POST" && sub === "/skill") {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) throw new HttpError(400, "Body must be an object");
        const kind = (body.kind ?? "skill") as "skill" | "combo" | "exam";
        if (!["skill", "combo", "exam"].includes(kind)) throw new HttpError(400, "kind must be skill, combo, or exam");
        if (!isPlainObject(body.meta) || typeof body.meta.id !== "string") throw new HttpError(400, "meta.id is required");
        const id = assertValidId(body.meta.id, "owner id");

        const result = await serialized(async () => {
          const cur = await requireCurriculum();
          if (findOwner(cur, id)) throw new HttpError(409, `Owner '${id}' already exists`);

          const nextCur: CurriculumDoc = {
            ...cur,
            nodes: [...cur.nodes],
            combos: [...cur.combos],
            exams: [...cur.exams],
          };
          if (kind === "skill") nextCur.nodes.push(body.meta as unknown as CurriculumNode);
          else if (kind === "combo") nextCur.combos.push(body.meta as unknown as CurriculumCombo);
          else nextCur.exams.push(body.meta as unknown as CurriculumExam);

          const errors = validateCurriculum(nextCur);
          if (errors.length) throw new HttpError(400, errors[0], { errors });

          const qDoc = body.questions !== undefined
            ? validateQuestionsPayload(body.questions, id)
            : { owner: id, questions: [] };
          const lDoc = body.lesson !== undefined && body.lesson !== null
            ? validateLessonPayload(body.lesson, id)
            : null;

          await writeJsonAtomic(questionPath(id), qDoc);
          if (lDoc) await writeJsonAtomic(lessonPath(id), lDoc);
          await writeJsonAtomic(curriculumPath(), nextCur);
          return { ok: true, owner: id, kind, meta: body.meta };
        });
        sendJson(res, 201, result);
        return;
      }

      // /api/studio/skill/:id (GET, PUT, DELETE)
      if (sub.startsWith("/skill/")) {
        const rawId = sub.slice("/skill/".length);
        const id = assertValidId(rawId, "skill id");

        if (method === "GET") {
          const cur = await requireCurriculum();
          const found = findOwner(cur, id);
          if (!found) throw new HttpError(404, `Owner '${id}' not found`);
          const [lesson, qFile] = await Promise.all([
            readJsonFile<Record<string, unknown>>(lessonPath(id)),
            readJsonFile<{ owner: string; questions: Record<string, unknown>[] }>(questionPath(id)),
          ]);
          sendJson(res, 200, {
            owner: id,
            kind: found.kind,
            meta: found.meta,
            lesson: lesson ?? null,
            questions: qFile ?? { owner: id, questions: [] },
          });
          return;
        }

        if (method === "PUT") {
          const body = await readJsonBody(req);
          if (!isPlainObject(body)) throw new HttpError(400, "Body must be an object");
          const written = await serialized(async () => {
            const cur = await requireCurriculum();
            if (!findOwner(cur, id)) throw new HttpError(404, `Owner '${id}' not found`);
            const files: string[] = [];

            if ("lesson" in body) {
              if (body.lesson === null) {
                if (body.deleteLesson !== true) {
                  throw new HttpError(400, "Deleting a lesson requires deleteLesson: true");
                }
                const lp = lessonPath(id);
                await assertNotSymlink(dirname(lp));
                await assertNotSymlink(lp);
                await unlink(lp).catch((e: unknown) => {
                  if ((e as NodeJS.ErrnoException)?.code !== "ENOENT") throw e;
                });
                files.push(`lessons/${id}.json (deleted)`);
              } else if (body.lesson !== undefined) {
                const validLesson = validateLessonPayload(body.lesson, id);
                await writeJsonAtomic(lessonPath(id), validLesson);
                files.push(`lessons/${id}.json`);
              }
            }

            if ("questions" in body && body.questions !== undefined) {
              const validQuestions = validateQuestionsPayload(body.questions, id);
              await writeJsonAtomic(questionPath(id), validQuestions);
              files.push(`questions/${id}.json`);
            }

            return files;
          });
          sendJson(res, 200, { ok: true, written });
          return;
        }

        if (method === "DELETE") {
          const deleted = await serialized(async () => {
            const cur = await requireCurriculum();
            const found = findOwner(cur, id);
            if (!found) throw new HttpError(404, `Owner '${id}' not found`);
            const deps = findDependents(cur, id);
            if (deps.total > 0) {
              throw new HttpError(409, `Cannot delete '${id}' because it is still referenced`, { dependents: deps });
            }
            const nextCur: CurriculumDoc = {
              ...cur,
              nodes: cur.nodes.filter((n) => n.id !== id),
              combos: cur.combos.filter((c) => c.id !== id),
              exams: cur.exams.filter((x) => x.id !== id),
            };
            await writeJsonAtomic(curriculumPath(), nextCur);
            await Promise.all([
              (async () => {
                const lp = lessonPath(id);
                await assertNotSymlink(dirname(lp));
                await assertNotSymlink(lp);
                await unlink(lp).catch((e: unknown) => { if ((e as NodeJS.ErrnoException)?.code !== "ENOENT") throw e; });
              })(),
              (async () => {
                const qp = questionPath(id);
                await assertNotSymlink(dirname(qp));
                await assertNotSymlink(qp);
                await unlink(qp).catch((e: unknown) => { if ((e as NodeJS.ErrnoException)?.code !== "ENOENT") throw e; });
              })(),
            ]);
            return id;
          });
          sendJson(res, 200, { ok: true, deleted });
          return;
        }
      }

      // POST /api/studio/preview
      if (method === "POST" && sub === "/preview") {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) throw new HttpError(400, "Body must be an object");
        if (typeof body.owner !== "string") throw new HttpError(400, "owner is required");
        assertValidId(body.owner, "owner");
        if (!existsSync(cliPath())) throw new HttpError(503, "content/studio_cli.py not found");
        const r = await runExecFile(pythonBin, [cliPath(), "preview"], {
          cwd: repoRoot,
          timeout: 20_000,
          stdin: JSON.stringify(body),
        });
        const data = parseCliJson(r, "preview");
        sendJson(res, 200, data);
        return;
      }

      // POST /api/studio/test-answer
      if (method === "POST" && sub === "/test-answer") {
        const body = await readJsonBody(req);
        if (!isPlainObject(body)) throw new HttpError(400, "Body must be an object");
        const kind = body.kind as QKind;
        if (typeof kind !== "string" || !VALID_KINDS.has(kind)) throw new HttpError(400, "Invalid question kind");
        if (!isPlainObject(body.variant)) throw new HttpError(400, "variant must be an object");
        const variant = body.variant as unknown as Variant;

        let verdict: unknown;
        let lineVerdict: unknown;

        if (kind === "input") {
          if (body.typed !== undefined) {
            const typed = Array.isArray(body.typed)
              ? body.typed.map((s) => String(s))
              : [String(body.typed)];
            verdict = check(variant as InputVariant, typed);
          }
          if (Array.isArray(body.lines)) {
            const lines: Line[] = body.lines.map((item) => {
              if (isPlainObject(item)) return { l: String(item.l ?? ""), x: String(item.x ?? "") };
              return { l: "", x: String(item) };
            });
            const idx = typeof body.lineIndex === "number" ? body.lineIndex : Math.max(0, lines.length - 1);
            if (lines.length > 0 && idx >= 0 && idx < lines.length) {
              lineVerdict = checkLine(variant as InputVariant, lines, idx);
            }
          }
        } else if (body.value !== undefined) {
          verdict = checkKind(kind, variant, body.value);
        }

        const checks = body.selfCheck ? runSelfCheck(kind, variant) : undefined;
        const ok = checks ? checks.every((c) => c.ok) : true;
        sendJson(res, 200, {
          ok,
          ...(verdict !== undefined ? { verdict } : {}),
          ...(lineVerdict !== undefined ? { lineVerdict } : {}),
          ...(checks !== undefined ? { checks } : {}),
        });
        return;
      }

      // POST /api/studio/validate
      if (method === "POST" && sub === "/validate") {
        await readJsonBody(req, true);
        if (!existsSync(cliPath())) throw new HttpError(503, "content/studio_cli.py not found");
        const r = await runExecFile(pythonBin, [cliPath(), "validate"], { cwd: repoRoot, timeout: 60_000 });
        const data = parseCliJson(r, "validate");
        sendJson(res, 200, data);
        return;
      }

      // GET /api/studio/generators
      if (method === "GET" && sub === "/generators") {
        if (!existsSync(cliPath())) throw new HttpError(503, "content/studio_cli.py not found");
        const r = await runExecFile(pythonBin, [cliPath(), "generators"], { cwd: repoRoot, timeout: 20_000 });
        const data = parseCliJson(r, "generators");
        sendJson(res, 200, data);
        return;
      }

      // GET /api/studio/git/diff
      if (method === "GET" && sub === "/git/diff") {
        const [st, df] = await Promise.all([
          runExecFile("git", ["status", "--porcelain", "--", "content"], { cwd: repoRoot, timeout: 15_000 }),
          runExecFile("git", ["diff", "--", "content"], { cwd: repoRoot, timeout: 15_000 }),
        ]);
        if (!st.ok) throw new HttpError(500, "git status failed", { stderr: truncateTail(st.stderr) });
        const files = st.stdout.split(/\r?\n/).filter((l) => l.trim().length > 0).map((l) => ({
          status: l.slice(0, 2).trim(),
          path: l.slice(3).trim(),
        }));
        const rawDiff = df.stdout;
        const truncated = Buffer.byteLength(rawDiff, "utf8") > MAX_DIFF_BYTES;
        const diff = truncated ? `${rawDiff.slice(0, MAX_DIFF_BYTES)}\n... (diff truncated at 500 KB)` : rawDiff;
        sendJson(res, 200, { ok: true, files, diff, truncated });
        return;
      }

      // POST /api/studio/git/commit
      if (method === "POST" && sub === "/git/commit") {
        const body = await readJsonBody(req);
        if (!isPlainObject(body) || typeof body.message !== "string") {
          throw new HttpError(400, "Commit message is required");
        }
        const message = body.message.trim();
        if (!message) throw new HttpError(400, "Commit message cannot be empty");
        if (message.length > 200) throw new HttpError(400, "Commit message exceeds 200 characters");
        if (CONTROL_RE.test(message)) throw new HttpError(400, "Commit message cannot contain control characters");
        if (message.startsWith("-")) throw new HttpError(400, "Commit message cannot start with '-'");

        const result = await serialized(async () => {
          const addRes = await runExecFile("git", ["add", "--", "content"], { cwd: repoRoot, timeout: 30_000 });
          if (!addRes.ok) throw new HttpError(500, "git add failed", { stderr: truncateTail(addRes.stderr) });

          const diffCached = await runExecFile("git", ["diff", "--cached", "--quiet", "--", "content"], { cwd: repoRoot, timeout: 10_000 });
          if (diffCached.ok) throw new HttpError(400, "No changes to commit under content/");

          const commitRes = await runExecFile("git", ["commit", "-m", message, "--", "content"], { cwd: repoRoot, timeout: 30_000 });
          if (!commitRes.ok) throw new HttpError(500, "git commit failed", { stderr: truncateTail(commitRes.stderr) });

          const shaRes = await runExecFile("git", ["rev-parse", "HEAD"], { cwd: repoRoot, timeout: 10_000 });
          return {
            ok: true,
            sha: shaRes.ok ? shaRes.stdout.trim() : "",
            summary: truncateTail(commitRes.stdout.trim(), 2000),
          };
        });
        sendJson(res, 200, result);
        return;
      }

      // POST /api/studio/build
      if (method === "POST" && sub === "/build") {
        const body = await readJsonBody(req, true);
        if (!isPlainObject(body)) throw new HttpError(400, "Body must be an object");
        const skillId = typeof body.skillId === "string" && body.skillId ? assertValidId(body.skillId, "skillId") : undefined;
        const runTests = body.runTests === true;
        const runWebBuild = body.runWebBuild === true;

        const result = await serialized(async () => {
          const steps: { name: string; ok: boolean; durationMs: number; stdout: string; stderr: string }[] = [];
          const record = (name: string, r: ExecResult) => {
            steps.push({
              name,
              ok: r.ok,
              durationMs: r.durationMs,
              stdout: truncateTail(r.stdout),
              stderr: truncateTail(r.stderr),
            });
            return r.ok;
          };

          let allOk = true;
          if (skillId && !runWebBuild) {
            if (!existsSync(cliPath())) throw new HttpError(503, "content/studio_cli.py not found");
            const r = await runExecFile(pythonBin, [cliPath(), "build-skill", skillId], { cwd: repoRoot, timeout: 60_000 });
            allOk = record(`build-skill (${skillId})`, r);
          } else {
            if (!existsSync(buildPath())) throw new HttpError(503, "content/build.py not found");
            const r = await runExecFile(pythonBin, [buildPath()], { cwd: repoRoot, timeout: 300_000 });
            allOk = record("content/build.py", r);
          }

          if (allOk && runTests) {
            const r = await runExecFile(process.execPath, ["--test", "test/"], { cwd: webDir, timeout: 180_000 });
            allOk = record("node --test test/", r);
          }

          if (allOk && runWebBuild) {
            const tscBin = join(webDir, "node_modules", "typescript", "bin", "tsc");
            const rTsc = await runExecFile(process.execPath, [tscBin, "--noEmit"], { cwd: webDir, timeout: 180_000 });
            allOk = record("tsc --noEmit", rTsc);
            if (allOk) {
              const viteBin = join(webDir, "node_modules", "vite", "bin", "vite.js");
              const rVite = await runExecFile(process.execPath, [viteBin, "build"], { cwd: webDir, timeout: 180_000 });
              allOk = record("vite build", rVite);
            }
          }

          return { ok: allOk, steps };
        });

        sendJson(res, 200, result);
        return;
      }

      sendJson(res, 404, { ok: false, error: `Unknown studio endpoint: ${method} ${pathname}` });
    } catch (e) {
      if (e instanceof HttpError) {
        sendJson(res, e.status, { ok: false, error: e.message, ...(e.extra ?? {}) });
        return;
      }
      const message = e instanceof Error ? e.message : "Internal studio error";
      sendJson(res, 500, { ok: false, error: message });
    }
  };
}

export function studio(options?: StudioOptions): Plugin {
  return {
    name: "content-studio",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(createStudioHandler(options));
    },
  };
}
