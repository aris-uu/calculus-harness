// Dev and preview server only: stores each probe in ../results on this computer, one JSON file per run.
// It only accepts results. Nothing here lists or returns them, so other people on the network cannot read them.
import { lstat, mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import { join, resolve, sep } from "node:path";
import type { Connect, Plugin } from "vite";
import { BATCH_BYTES, MAX_BYTES, displayName, fileName, readAttempts, readProfile, size, valid } from "./results-format.ts";
import { personPath, savePractice } from "./server/files.ts";
import { extend, readUpload } from "./server/delta.ts";
import { offline } from "./server/offline.ts";

const dirPath = () => resolve(process.env.RESULTS_DIR ?? resolve(import.meta.dirname, "../results"));
const MAX_FILES = 5000;
const LOCAL_HOST = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::(\d{1,5}))?$/i;
export function isLocalHost(host: string | undefined): boolean {
  if (!host) return false;
  const m = LOCAL_HOST.exec(host);
  if (!m) return false;
  return !m[1] || (Number(m[1]) >= 1 && Number(m[1]) <= 65535);
}

async function body(req: IncomingMessage, limit: number) {
  const cl = req.headers["content-length"];
  if (typeof cl === "string" && /^\d+$/.test(cl.trim()) && Number(cl.trim()) > limit) throw new Error("too large");
  const parts: Buffer[] = [];
  let n = 0;
  for await (const c of req) {
    const buf = Buffer.isBuffer(c) ? c : Buffer.from(c);
    n += buf.length;
    if (n > limit) throw new Error("too large");
    parts.push(buf);
  }
  const text = new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(parts));
  return JSON.parse(text);
}
async function store(x: unknown) {
  const { run, base } = readUpload(x);
  const dir = dirPath();
  await mkdir(dir, { recursive: true });
  const path = resolve(dir, fileName(run));
  if (!path.startsWith(dir + sep)) throw new Error("invalid");
  const stat = await lstat(path).catch(e => { if (e.code !== "ENOENT") throw e; return null; });
  if (stat?.isSymbolicLink()) throw new Error("invalid");
  const old = stat ? await readFile(path, "utf8").then(JSON.parse) : null;
  const s = base ? await extend(run, old?.session, base) : run.session;
  if (!s) throw new Error("stale");
  if (old && (size(old.session) > size(s) || (size(old.session) === size(s) && old.session.done))) return; // never replace a run with a shorter copy of it
  if (!old && (await readdir(dir)).length >= MAX_FILES) throw new Error("full");
  const tmp = `${path}.tmp`;
  await writeFile(tmp, JSON.stringify({ name: run.name, saved: new Date().toISOString(), session: s }, null, 1));
  await rename(tmp, path);
}
async function practice(x: any, profile: boolean) {
  valid(x?.user == null);
  const dir = dirPath(), name = displayName(x?.name), path = personPath(dir, name);
  const p = profile ? readProfile(x) : null, attempts = profile ? [] : readAttempts(x);
  await mkdir(dir, { recursive: true });
  const files = await readdir(dir);
  if (files.length >= MAX_FILES && !files.some(f => join(dir, f) === path)) throw new Error("full");
  savePractice(path, name, attempts, p?.profile, p?.profileAt);
}
let queue: Promise<unknown> = Promise.resolve(); // one at a time: two sends of the same run must not cross
export const handle: Connect.NextHandleFunction = async (req: IncomingMessage, res: ServerResponse, next) => {
  const path = req.url?.split("?")[0];
  if (path?.startsWith("/api/")) {
    res.setHeader("x-content-type-options", "nosniff");
    if (!isLocalHost(req.headers.host) || String(req.headers["sec-fetch-site"] ?? "").toLowerCase() === "cross-site") {
      res.statusCode = 403; res.end(); return;
    }
  }
  if (path === "/api/copy") { res.setHeader("content-type", "application/json"); res.end("[]"); return; } // texts are only edited on Cloudflare
  if (path === "/api/me" || path === "/api/classes" || path === "/api/draft" || path === "/api/wipe") {
    res.setHeader("cache-control","no-store");
    if (req.headers.origin && req.headers.origin !== `http://${req.headers.host}` && req.headers.origin !== `https://${req.headers.host}`) { res.statusCode = 403; res.end(); return; }
    if (path !== "/api/me" || req.method !== "GET") { res.statusCode = path === "/api/me" ? 405 : 404; res.end(); return; }
    res.setHeader("content-type","application/json");
    res.end(JSON.stringify({ providers: [], user: null }));
    return;
  }
  if (path !== "/api/results" && path !== "/api/attempts" && path !== "/api/profile") return next();
  const profile = path === "/api/profile";
  res.setHeader("cache-control", "no-store");
  if (req.method === "GET" && path !== "/api/results") {
    if (req.headers.origin && req.headers.origin !== `http://${req.headers.host}` && req.headers.origin !== `https://${req.headers.host}`) { res.statusCode = 403; res.end(); return; }
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify(profile ? { profile: null, profileAt: 0 } : { attempts: [], since: 0, more: false }));
    return;
  }
  const end = (code: number) => { res.statusCode = code; res.end(); };
  // only this app's own pages: other sites cannot send JSON here without a matching origin
  if (req.method !== (profile ? "PUT" : "POST") || req.headers["content-type"]?.split(";")[0].trim().toLowerCase() !== "application/json" || req.headers.origin !== `http://${req.headers.host}`) return end(403);
  try {
    const x = await body(req, path === "/api/results" ? MAX_BYTES : profile ? 16384 : BATCH_BYTES);
    if (x?.user != null) return end(403);
    const job = queue.then(() => path === "/api/results" ? store(x) : practice(x, profile));
    queue = job.catch(() => {});
    await job;
    end(204);
  } catch (e) { end(e instanceof Error && (e.message === "stale" || e.message === "full" && path === "/api/attempts") ? 409 : 400); }
};
export const results = (): Plugin[] => [offline(), {
  name: "results",
  configureServer: (s) => { s.middlewares.use(handle); },
  configurePreviewServer: (s) => { s.middlewares.use(handle); },
}];
