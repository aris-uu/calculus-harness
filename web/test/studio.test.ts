import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readdir, readFile, rm, symlink, unlink, writeFile } from "node:fs/promises";
import http from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { createStudioHandler, studio, type CurriculumDoc } from "../server/studio.ts";

interface HttpRes {
  status: number;
  headers: http.IncomingHttpHeaders;
  text: string;
  json: any;
}

function sendReq(
  port: number,
  opts: {
    method?: string;
    path: string;
    headers?: Record<string, string>;
    body?: string | Buffer;
    omitOrigin?: boolean;
    omitContentType?: boolean;
  },
): Promise<HttpRes> {
  const method = opts.method ?? "GET";
  const host = opts.headers?.host ?? opts.headers?.Host ?? `127.0.0.1:${port}`;
  const isMut = ["POST", "PUT", "DELETE", "PATCH"].includes(method.toUpperCase());
  const headers: Record<string, string> = {
    host,
    ...(isMut && !opts.omitOrigin ? { origin: `http://${host}` } : {}),
    ...(isMut && !opts.omitContentType ? { "content-type": "application/json" } : {}),
    ...(opts.headers ?? {}),
  };
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: "127.0.0.1", port, path: opts.path, method, headers }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
      res.on("end", () => {
        const text = Buffer.concat(chunks).toString("utf8");
        let json: any = null;
        try { json = JSON.parse(text); } catch { /* non-json */ }
        resolve({ status: res.statusCode ?? 0, headers: res.headers, text, json });
      });
    });
    req.on("error", reject);
    if (opts.body !== undefined) req.write(opts.body);
    req.end();
  });
}

function baseCurriculum(): CurriculumDoc {
  return {
    version: 2,
    strands: [
      { id: "A", title: "Aljabar", en: "Algebra" },
      { id: "L", title: "Limit", en: "Limits" },
    ],
    gates: [
      { id: "g_alg", title: "Aljabar Dasar", en: "Basic Algebra" },
      { id: "g_lim", title: "Limit", en: "Limits" },
    ],
    nodes: [
      { id: "alg_lin", kind: "skill", strand: "A", topic: "g_alg", title: "Persamaan linear", en: "Linear equations", description: "", req: [], lv: 1.0, conf: [], auto: { secs: 4, qs: null } },
      { id: "lim_sub", kind: "concept", strand: "L", topic: "g_lim", title: "Limit substitusi", en: "Direct substitution", description: "", req: ["alg_lin"], lv: 2.0, conf: [] },
    ],
    combos: [{ id: "m_mix", uses: ["alg_lin", "lim_sub"] }],
    exams: [{ id: "x_uts1", topics: ["g_lim"], uses: ["lim_sub"], pts: 5 }],
    quizzes: [{ id: "q1", title: "Kuis 1", en: "Quiz 1", min: 45, items: ["lim_sub"], topics: ["g_lim"], kind: "kuis" }],
  };
}

const MOCK_STUDIO_CLI = `import json, sys

cmd = sys.argv[1] if len(sys.argv) > 1 else ""
if cmd == "validate":
    print(json.dumps({
        "ok": True,
        "errors": [],
        "warnings": [],
        "stats": {"skills": 2, "questions": 2},
        "coverage": {"missing_lessons": []}
    }))
elif cmd == "preview":
    req = json.loads(sys.stdin.read() or "{}")
    owner = req.get("owner", "unknown")
    out = {"ok": True, "errors": []}
    if "question" in req and req["question"] is not None:
        q = req["question"]
        n = int(req.get("variants") or 2)
        out["question"] = {
            "id": f"{owner}.1",
            "kind": q.get("kind", "input"),
            "space": n,
            "v": [{"p": q.get("prompt", ""), "a": ["5"], "st": [{"d": "Step 1", "x": "2+3=5"}]} for _ in range(n)]
        }
    if "lesson" in req and req["lesson"] is not None:
        out["lesson"] = {"idea": req["lesson"].get("idea", ""), "ex": "1", "f": "<svg viewBox='0 0 10 10'></svg>"}
    print(json.dumps(out))
elif cmd == "build-skill":
    owner = sys.argv[2] if len(sys.argv) > 2 else ""
    print(json.dumps({"ok": True, "errors": [], "written": [f"public/q/{owner}.json"]}))
elif cmd == "generators":
    print(json.dumps({
        "figures": [{"name": "number_line", "doc": "Draw a number line", "params": ["lo", "hi"]}],
        "helpers": [{"name": "factor_quad", "doc": "Factor quadratic", "params": ["a", "b", "c"]}]
    }))
else:
    print(json.dumps({"ok": False, "errors": [{"message": f"unknown command {cmd}"}]}))
    sys.exit(1)
`;

describe("studio backend API", () => {
  let rootDir = "";
  let contentDir = "";
  let server: http.Server;
  let port = 0;

  before(async () => {
    rootDir = await mkdtemp(join(tmpdir(), "calc-studio-test-"));
    contentDir = join(rootDir, "content");
    await mkdir(join(contentDir, "lessons"), { recursive: true });
    await mkdir(join(contentDir, "questions"), { recursive: true });
    await writeFile(join(contentDir, "curriculum.json"), JSON.stringify(baseCurriculum(), null, 2));
    await writeFile(join(contentDir, "lessons", "alg_lin.json"), JSON.stringify({ skill: "alg_lin", idea: "Selesaikan $ax=b$.", ex: 1 }, null, 2));
    await writeFile(join(contentDir, "questions", "alg_lin.json"), JSON.stringify({ owner: "alg_lin", questions: [{ kind: "input", prompt: "Hitung $2+3$.", ans: "5" }] }, null, 2));
    await writeFile(join(contentDir, "questions", "lim_sub.json"), JSON.stringify({ owner: "lim_sub", questions: [{ kind: "mc", prompt: "Pilih benar.", right: "$1$", wrongs: ["$0$"] }] }, null, 2));
    await writeFile(join(contentDir, "studio_cli.py"), MOCK_STUDIO_CLI, "utf8");

    // Initialize an isolated git repo so git diff / commit tests run cleanly without touching the real workspace.
    execFileSync("git", ["init"], { cwd: rootDir, stdio: "ignore" });
    execFileSync("git", ["config", "user.email", "studio-test@example.com"], { cwd: rootDir, stdio: "ignore" });
    execFileSync("git", ["config", "user.name", "Studio Test"], { cwd: rootDir, stdio: "ignore" });
    execFileSync("git", ["add", "."], { cwd: rootDir, stdio: "ignore" });
    execFileSync("git", ["commit", "-m", "initial fixture"], { cwd: rootDir, stdio: "ignore" });

    const handler = createStudioHandler({ contentDir, repoRoot: rootDir, webDir: rootDir });
    server = http.createServer((req, res) => {
      handler(req, res, () => {
        res.statusCode = 404;
        res.end("passthrough");
      });
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
    port = (server.address() as { port: number }).port;
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await rm(rootDir, { recursive: true, force: true });
  });

  test("plugin applies only to dev serve, never preview", () => {
    const p = studio({ contentDir, repoRoot: rootDir, webDir: rootDir });
    assert.equal(p.apply, "serve");
    assert.equal(typeof p.configureServer, "function");
    assert.equal("configurePreviewServer" in p, false);
  });

  test("security: rejects non-localhost Host, cross-site, bad Origin, missing Content-Type, path traversal, oversized body, prototype keys", async () => {
    const rHost = await sendReq(port, { path: "/api/studio/status", headers: { host: "evil.com" } });
    assert.equal(rHost.status, 403);
    assert.equal(rHost.headers["cache-control"], "no-store");
    assert.equal(rHost.headers["x-content-type-options"], "nosniff");
    assert.equal(rHost.headers["x-frame-options"], "DENY");
    assert.equal(rHost.headers["referrer-policy"], "no-referrer");

    const rHostTrick = await sendReq(port, { path: "/api/studio/status", headers: { host: "localhost.evil.com" } });
    assert.equal(rHostTrick.status, 403);

    const rCross = await sendReq(port, { path: "/api/studio/status", headers: { "sec-fetch-site": "cross-site" } });
    assert.equal(rCross.status, 403);

    const rGetOrigin = await sendReq(port, { path: "/api/studio/status", headers: { origin: "http://evil.com" } });
    assert.equal(rGetOrigin.status, 403);

    const rMutOrigin = await sendReq(port, {
      method: "POST",
      path: "/api/studio/validate",
      headers: { origin: "http://evil.com" },
      body: "{}",
    });
    assert.equal(rMutOrigin.status, 403);

    const rMutNoOrigin = await sendReq(port, {
      method: "POST",
      path: "/api/studio/validate",
      omitOrigin: true,
      body: "{}",
    });
    assert.equal(rMutNoOrigin.status, 403);

    const rNoCt = await sendReq(port, {
      method: "POST",
      path: "/api/studio/validate",
      omitContentType: true,
      body: "{}",
    });
    assert.equal(rNoCt.status, 403);

    for (const badId of ["../secret", "..%2fsecret", "Lim_Sub", "a/b", "1bad", "a", "con", "nul", "com1", "lpt9"]) {
      const r = await sendReq(port, { path: `/api/studio/skill/${badId}` });
      assert.equal(r.status, 400, `expected 400 for id ${badId}`);
    }

    // Reserved Windows device names rejected in curriculum PUT and skill POST
    for (const reserved of ["con", "nul", "com1"]) {
      const curBad = baseCurriculum();
      curBad.nodes[0].id = reserved;
      const rCur = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(curBad) });
      assert.equal(rCur.status, 400, `expected 400 for reserved curriculum id ${reserved}`);
      const rCreate = await sendReq(port, { method: "POST", path: "/api/studio/skill", body: JSON.stringify({ kind: "skill", meta: { id: reserved, kind: "concept", strand: "A", topic: "g_alg", title: "X", en: "X", req: [], lv: 1, conf: [] }, questions: [{ kind: "input", prompt: "x", ans: "1" }] }) });
      assert.equal(rCreate.status, 400, `expected 400 for reserved skill id ${reserved}`);
    }

    // Oversized body (> 2 MB)
    const big = Buffer.alloc(2 * 1024 * 1024 + 64, "a");
    const rBig = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: big });
    assert.equal(rBig.status, 413);

    // Prototype pollution keys
    for (const payload of [
      '{"__proto__":{"polluted":true}}',
      '{"nested":{"constructor":{"x":1}}}',
      '{"a":[{"prototype":{}}]}',
    ]) {
      const rProto = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: payload });
      assert.equal(rProto.status, 400, `expected 400 for ${payload}`);
    }

    // Invalid git commit messages
    for (const badMsg of ["", "   ", "-m inject", "line1\nline2", "ctrl\x00char", "a".repeat(201)]) {
      const rMsg = await sendReq(port, {
        method: "POST",
        path: "/api/studio/git/commit",
        body: JSON.stringify({ message: badMsg }),
      });
      assert.equal(rMsg.status, 400, `expected 400 for commit message ${JSON.stringify(badMsg)}`);
    }
  });

  test("status works gracefully even when curriculum.json is missing", async () => {
    const emptyDir = await mkdtemp(join(tmpdir(), "calc-studio-empty-"));
    const h = createStudioHandler({ contentDir: join(emptyDir, "content"), repoRoot: emptyDir, webDir: emptyDir });
    const s = http.createServer((req, res) => h(req, res, () => { res.statusCode = 404; res.end(); }));
    await new Promise<void>((resolve) => s.listen(0, "127.0.0.1", () => resolve()));
    const p = (s.address() as { port: number }).port;
    try {
      const r = await sendReq(p, { path: "/api/studio/status" });
      assert.equal(r.status, 200);
      assert.equal(r.json.ok, true);
      assert.equal(r.json.hasCurriculum, false);
      assert.equal(r.json.hasCli, false);
    } finally {
      await new Promise<void>((resolve) => s.close(() => resolve()));
      await rm(emptyDir, { recursive: true, force: true });
    }
  });

  test("curriculum CRUD validates cycles, duplicates, missing refs, and writes atomically", async () => {
    const rStatus = await sendReq(port, { path: "/api/studio/status" });
    assert.equal(rStatus.status, 200);
    assert.equal(rStatus.json.hasCurriculum, true);
    assert.equal(rStatus.json.hasCli, true);

    const rGet = await sendReq(port, { path: "/api/studio/curriculum" });
    assert.equal(rGet.status, 200);
    assert.equal(rGet.json.nodes.length, 2);

    // Reject prerequisite cycle
    const cyclic = baseCurriculum();
    cyclic.nodes[0].req = ["lim_sub"];
    const rCycle = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(cyclic) });
    assert.equal(rCycle.status, 400);
    assert.match(rCycle.json.error, /cycle/i);

    // Reject duplicate skill id
    const dup = baseCurriculum();
    dup.nodes.push({ ...dup.nodes[0] });
    const rDup = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(dup) });
    assert.equal(rDup.status, 400);

    // Reject unknown prerequisite
    const missingRef = baseCurriculum();
    missingRef.nodes[1].req = ["does_not_exist"];
    const rRef = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(missingRef) });
    assert.equal(rRef.status, 400);

    // Valid update writes atomically with no leftover .tmp files
    const updated = baseCurriculum();
    updated.nodes[0].description = "Updated description";
    const rPut = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(updated) });
    assert.equal(rPut.status, 200);
    const files = await readdir(contentDir);
    assert.equal(files.some((f) => f.endsWith(".tmp")), false);
  });

  test("curriculum v2 validation: enforces version 2, rejects legacy basics, validates kind and auto fields", async () => {
    // Reject version 1
    const v1 = { ...baseCurriculum(), version: 1 };
    const rV1 = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(v1) });
    assert.equal(rV1.status, 400);
    assert.match(rV1.json.error, /version/i);

    // Reject legacy top-level basics array
    const withBasics = { ...baseCurriculum(), basics: [] };
    const rBasics = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(withBasics) });
    assert.equal(rBasics.status, 400);
    assert.match(rBasics.json.error, /basics/i);

    // Reject missing or invalid node.kind
    const badKind = baseCurriculum() as any;
    badKind.nodes[0].kind = "basic";
    const rBadKind = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(badKind) });
    assert.equal(rBadKind.status, 400);

    // Reject kind="skill" without auto
    const skillNoAuto = baseCurriculum();
    delete skillNoAuto.nodes[0].auto;
    const rNoAuto = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(skillNoAuto) });
    assert.equal(rNoAuto.status, 400);
    assert.match(rNoAuto.json.error, /auto/i);

    // Reject kind="concept" with auto
    const conceptWithAuto = baseCurriculum();
    conceptWithAuto.nodes[1].auto = { secs: 4 };
    const rConceptAuto = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(conceptWithAuto) });
    assert.equal(rConceptAuto.status, 400);
    assert.match(rConceptAuto.json.error, /auto/i);

    // Reject invalid auto.secs
    for (const badSecs of [0, -3, "4"]) {
      const cur = baseCurriculum() as any;
      cur.nodes[0].auto = { secs: badSecs };
      const r = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(cur) });
      assert.equal(r.status, 400, `expected 400 for auto.secs=${JSON.stringify(badSecs)}`);
    }

    // Reject invalid auto.qs
    for (const badQs of [[], [""], [123]]) {
      const cur = baseCurriculum() as any;
      cur.nodes[0].auto = { secs: 4, qs: badQs };
      const r = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(cur) });
      assert.equal(r.status, 400, `expected 400 for auto.qs=${JSON.stringify(badQs)}`);
    }

    // Reject invalid auto.grid
    for (const badGrid of [[1], [1, 2, 3], [0, 2], [-1, 3], [1.5, 2], ["1", "2"]]) {
      const cur = baseCurriculum() as any;
      cur.nodes[0].auto = { secs: 4, grid: badGrid };
      const r = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(cur) });
      assert.equal(r.status, 400, `expected 400 for auto.grid=${JSON.stringify(badGrid)}`);
    }

    // Reject invalid auto.probe
    const badProbe = baseCurriculum() as any;
    badProbe.nodes[0].auto = { secs: 4, probe: "false" };
    const rProbe = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(badProbe) });
    assert.equal(rProbe.status, 400);

    // Reject unknown auto.group
    const missingGroup = baseCurriculum();
    missingGroup.nodes[0].auto = { secs: 4, group: "nonexistent_parent" };
    const rMissingGroup = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(missingGroup) });
    assert.equal(rMissingGroup.status, 400);

    // Reject self-referencing auto.group
    const selfGroup = baseCurriculum();
    selfGroup.nodes[0].auto = { secs: 4, group: "alg_lin" };
    const rSelfGroup = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(selfGroup) });
    assert.equal(rSelfGroup.status, 400);

    // Reject circular auto.group chain (a -> b -> a)
    const groupCycle = baseCurriculum();
    groupCycle.nodes.push(
      { id: "grp_a", kind: "skill", strand: "A", topic: "g_alg", title: "A", en: "A", req: [], lv: 1, conf: [], auto: { secs: 3, group: "grp_b", probe: false } },
      { id: "grp_b", kind: "skill", strand: "A", topic: "g_alg", title: "B", en: "B", req: [], lv: 1, conf: [], auto: { secs: 3, group: "grp_a", probe: false } },
    );
    const rGroupCycle = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(groupCycle) });
    assert.equal(rGroupCycle.status, 400);
    assert.match(rGroupCycle.json.error, /cycle/i);

    // Accept valid atomic skill with group, grid, qs, probe: false (then restore clean fixture)
    const validAtomic = baseCurriculum();
    validAtomic.nodes.push({
      id: "alg_fact_2_3",
      kind: "skill",
      strand: "A",
      topic: "g_alg",
      title: "Fakta 2x3",
      en: "Fact 2x3",
      req: [],
      lv: 1,
      conf: [],
      auto: { secs: 2.5, qs: ["alg_fact_2_3.1"], group: "alg_lin", grid: [2, 3], probe: false },
    });
    const rValid = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(validAtomic) });
    assert.equal(rValid.status, 200);
    const rRestore = await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(baseCurriculum()) });
    assert.equal(rRestore.status, 200);
  });

  test("skill CRUD: create, duplicate 409, update lesson/questions, delete blocked by dependents (409), delete unreferenced", async () => {
    // GET existing skill
    const rGet = await sendReq(port, { path: "/api/studio/skill/alg_lin" });
    assert.equal(rGet.status, 200);
    assert.equal(rGet.json.kind, "skill");
    assert.equal(rGet.json.lesson.skill, "alg_lin");

    // POST new concept node
    const newSkill = {
      kind: "skill",
      meta: { id: "der_pow", kind: "concept", strand: "L", topic: "g_lim", title: "Aturan pangkat", en: "Power rule", description: "", req: ["lim_sub"], lv: 3.0, conf: [] },
      lesson: { skill: "der_pow", idea: "Turunan $x^n$ adalah $nx^{n-1}$.", ex: 1 },
      questions: [{ kind: "input", prompt: "Turunan $x^2$.", ans: "2x" }],
    };
    const rPost = await sendReq(port, { method: "POST", path: "/api/studio/skill", body: JSON.stringify(newSkill) });
    assert.equal(rPost.status, 201);
    assert.equal(existsSync(join(contentDir, "lessons", "der_pow.json")), true);
    assert.equal(existsSync(join(contentDir, "questions", "der_pow.json")), true);

    // Duplicate creation -> 409
    const rDup = await sendReq(port, { method: "POST", path: "/api/studio/skill", body: JSON.stringify(newSkill) });
    assert.equal(rDup.status, 409);

    // Deleting lesson without deleteLesson: true -> 400
    const rNoConfirm = await sendReq(port, {
      method: "PUT",
      path: "/api/studio/skill/der_pow",
      body: JSON.stringify({ lesson: null }),
    });
    assert.equal(rNoConfirm.status, 400);

    // Updating questions & deleting lesson with confirm -> 200
    const rUpdate = await sendReq(port, {
      method: "PUT",
      path: "/api/studio/skill/der_pow",
      body: JSON.stringify({
        lesson: null,
        deleteLesson: true,
        questions: { owner: "der_pow", questions: [{ kind: "input", prompt: "Turunan $x^3$.", ans: "3x^2" }] },
      }),
    });
    assert.equal(rUpdate.status, 200);
    assert.equal(existsSync(join(contentDir, "lessons", "der_pow.json")), false);

    // No leftover .tmp files in lessons/ or questions/
    assert.equal((await readdir(join(contentDir, "lessons"))).some((f) => f.endsWith(".tmp")), false);
    assert.equal((await readdir(join(contentDir, "questions"))).some((f) => f.endsWith(".tmp")), false);

    // DELETE alg_lin is blocked by dependents (lim_sub.req, combos) -> 409
    const rBlocked = await sendReq(port, { method: "DELETE", path: "/api/studio/skill/alg_lin" });
    assert.equal(rBlocked.status, 409);
    assert.ok(rBlocked.json.dependents.req.includes("lim_sub"));

    // Create atomic child referencing der_pow via auto.group -> deleting der_pow is blocked with dependents.children
    const childSkill = {
      kind: "skill",
      meta: {
        id: "der_pow_fact",
        kind: "skill",
        strand: "L",
        topic: "g_lim",
        title: "Fakta turunan x^2",
        en: "Derivative fact x^2",
        description: "",
        req: [],
        lv: 3.0,
        conf: [],
        auto: { secs: 3, group: "der_pow", grid: [1, 2], probe: false },
      },
      questions: [{ kind: "input", prompt: "Turunan $x^2$.", ans: "2x" }],
    };
    const rChild = await sendReq(port, { method: "POST", path: "/api/studio/skill", body: JSON.stringify(childSkill) });
    assert.equal(rChild.status, 201);

    const rParentBlocked = await sendReq(port, { method: "DELETE", path: "/api/studio/skill/der_pow" });
    assert.equal(rParentBlocked.status, 409);
    assert.deepEqual(rParentBlocked.json.dependents.children, ["der_pow_fact"]);

    // Delete child first, then parent succeeds -> 200 and cleans up files
    const rDelChild = await sendReq(port, { method: "DELETE", path: "/api/studio/skill/der_pow_fact" });
    assert.equal(rDelChild.status, 200);

    const rDel = await sendReq(port, { method: "DELETE", path: "/api/studio/skill/der_pow" });
    assert.equal(rDel.status, 200);
    assert.equal(existsSync(join(contentDir, "questions", "der_pow.json")), false);
  });

  test("test-answer grades input, lines, non-input kinds, and selfCheck using real checkers", async () => {
    const inputVariant = {
      p: "Hitung turunan $x^3$.",
      a: ["3x^2"],
      bad: [["x^2", "der_pow", "Lupa mengalikan pangkatnya."], ["3x^3", "der_pow", "Pangkat belum dikurangi 1."]],
      st: [{ d: "Kalikan koefisien dan kurangi pangkat", x: "3x^2", a: "3x^2", l: "f'(x)" }],
    };

    const rRight = await sendReq(port, {
      method: "POST",
      path: "/api/studio/test-answer",
      body: JSON.stringify({ kind: "input", variant: inputVariant, typed: ["3x^2"] }),
    });
    assert.equal(rRight.status, 200);
    assert.equal(rRight.json.verdict.kind, "right");

    const rBad = await sendReq(port, {
      method: "POST",
      path: "/api/studio/test-answer",
      body: JSON.stringify({ kind: "input", variant: inputVariant, typed: ["x^2"] }),
    });
    assert.equal(rBad.json.verdict.kind, "wrong");
    assert.equal(rBad.json.verdict.tag, "der_pow");

    const rLines = await sendReq(port, {
      method: "POST",
      path: "/api/studio/test-answer",
      body: JSON.stringify({ kind: "input", variant: inputVariant, lines: [{ l: "f'(x)", x: "3x^2" }], lineIndex: 0 }),
    });
    assert.equal(rLines.json.lineVerdict.kind, "done");

    const rSelf = await sendReq(port, {
      method: "POST",
      path: "/api/studio/test-answer",
      body: JSON.stringify({ kind: "input", variant: inputVariant, selfCheck: true }),
    });
    assert.equal(rSelf.status, 200);
    assert.equal(rSelf.json.ok, true);
    assert.equal(rSelf.json.checks.length, 3);
    assert.equal(rSelf.json.checks.every((c: { ok: boolean }) => c.ok), true);

    // Non-input kind (mc) + selfCheck detecting duplicate mathematical value
    const mcOk = { p: "Pilih nilai $2+3$.", o: ["$5$", "$4$", "$6$"], t: ["", "alg_lin", ""] };
    const rMc = await sendReq(port, {
      method: "POST",
      path: "/api/studio/test-answer",
      body: JSON.stringify({ kind: "mc", variant: mcOk, value: 0, selfCheck: true }),
    });
    assert.equal(rMc.json.ok, true);
    assert.equal(rMc.json.verdict.out, "right");

    const mcDup = { p: "Pilih nilai $2+3$.", o: ["$5$", "$2+3$"] };
    const rMcDup = await sendReq(port, {
      method: "POST",
      path: "/api/studio/test-answer",
      body: JSON.stringify({ kind: "mc", variant: mcDup, selfCheck: true }),
    });
    assert.equal(rMcDup.json.ok, false);
  });

  test("preview, validate, generators, and build-skill forward cleanly to studio_cli.py", async () => {
    const rGen = await sendReq(port, { path: "/api/studio/generators" });
    assert.equal(rGen.status, 200);
    assert.equal(rGen.json.figures[0].name, "number_line");
    assert.equal(rGen.json.helpers[0].name, "factor_quad");

    const rVal = await sendReq(port, { method: "POST", path: "/api/studio/validate", body: "{}" });
    assert.equal(rVal.status, 200);
    assert.equal(rVal.json.ok, true);
    assert.equal(rVal.json.stats.skills, 2);

    const rPrev = await sendReq(port, {
      method: "POST",
      path: "/api/studio/preview",
      body: JSON.stringify({ owner: "alg_lin", question: { kind: "input", prompt: "Hitung $2+3$." }, variants: 3 }),
    });
    assert.equal(rPrev.status, 200);
    assert.equal(rPrev.json.ok, true);
    assert.equal(rPrev.json.question.v.length, 3);

    const rBuild = await sendReq(port, {
      method: "POST",
      path: "/api/studio/build",
      body: JSON.stringify({ skillId: "alg_lin" }),
    });
    assert.equal(rBuild.status, 200);
    assert.equal(rBuild.json.ok, true);
    assert.equal(rBuild.json.steps[0].name, "build-skill (alg_lin)");
  });

  test("git diff and commit stage and commit ONLY content/, leaving outside files untouched", async () => {
    // Modify both an unrelated file outside content/ and a file inside content/
    await writeFile(join(rootDir, "outside.txt"), "do not commit me\n", "utf8");
    const cur = baseCurriculum();
    cur.nodes[0].description = "Ready to commit";
    await sendReq(port, { method: "PUT", path: "/api/studio/curriculum", body: JSON.stringify(cur) });

    const rDiff = await sendReq(port, { path: "/api/studio/git/diff" });
    assert.equal(rDiff.status, 200);
    assert.equal(rDiff.json.files.some((f: { path: string }) => f.path.includes("curriculum.json")), true);
    assert.equal(rDiff.json.files.some((f: { path: string }) => f.path.includes("outside.txt")), false);

    const rCommit = await sendReq(port, {
      method: "POST",
      path: "/api/studio/git/commit",
      body: JSON.stringify({ message: "content: update alg_lin description" }),
    });
    assert.equal(rCommit.status, 200);
    assert.equal(rCommit.json.ok, true);
    assert.match(rCommit.json.sha, /^[0-9a-f]{40}$/);

    // Verify outside.txt was NOT committed
    const committedFiles = execFileSync("git", ["show", "--name-only", "--pretty=format:", "HEAD"], { cwd: rootDir, encoding: "utf8" })
      .split(/\r?\n/)
      .filter(Boolean);
    assert.equal(committedFiles.every((f) => f.startsWith("content/")), true);
    assert.equal(committedFiles.includes("outside.txt"), false);
  });

  test("symlinked content files are rejected when host OS permits symlinks", async (t) => {
    const outside = join(rootDir, "secret.json");
    const linkPath = join(contentDir, "questions", "sym_bad.json");
    await writeFile(outside, JSON.stringify({ owner: "sym_bad", questions: [] }), "utf8");
    try {
      await symlink(outside, linkPath);
    } catch (e: unknown) {
      if ((e as NodeJS.ErrnoException)?.code === "EPERM") {
        t.skip("host OS denied symlink creation");
        return;
      }
      throw e;
    }
    try {
      const cur = baseCurriculum();
      cur.nodes.push({ id: "sym_bad", kind: "concept", strand: "A", topic: "g_alg", title: "Sym", en: "Sym", description: "", req: [], lv: 1, conf: [] });
      await writeFile(join(contentDir, "curriculum.json"), JSON.stringify(cur, null, 2));
      const r = await sendReq(port, { path: "/api/studio/skill/sym_bad" });
      assert.equal(r.status, 400);
    } finally {
      await unlink(linkPath).catch(() => {});
      await writeFile(join(contentDir, "curriculum.json"), JSON.stringify(baseCurriculum(), null, 2));
    }
  });

  test("production bundle (web/dist) contains zero studio chunks or /api/studio strings when built", async (t) => {
    const distDir = join(import.meta.dirname, "..", "dist");
    if (!existsSync(distDir)) {
      t.skip("web/dist not built yet");
      return;
    }
    const assetsDir = join(distDir, "assets");
    const files = existsSync(assetsDir) ? await readdir(assetsDir) : [];
    for (const f of files) {
      assert.equal(/studio/i.test(f), false, `unexpected studio asset in dist: ${f}`);
      if (f.endsWith(".js") || f.endsWith(".css")) {
        const text = await readFile(join(assetsDir, f), "utf8");
        assert.equal(text.includes("/api/studio"), false, `found /api/studio in dist/${f}`);
      }
    }
    const indexHtml = await readFile(join(distDir, "index.html"), "utf8");
    assert.equal(indexHtml.includes("/api/studio"), false);
  });
});
