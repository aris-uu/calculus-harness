// Dev and preview server only: stores each probe in ../results on this computer, one JSON file per run.
// It only accepts results. Nothing here lists or returns them, so other people on the network cannot read them.
import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import { join, resolve } from "node:path";
import type { Connect, Plugin } from "vite";
import { BATCH_BYTES, MAX_BYTES, displayName, fileName, readAttempts, readProfile, size, valid } from "./results-format.ts";
import { personPath, savePractice } from "./server/files.ts";
import { extend, readUpload } from "./server/delta.ts";
import { offline } from "./server/offline.ts";

const DIR = process.env.RESULTS_DIR ?? resolve(import.meta.dirname, "../results");
const MAX_FILES = 5000;

async function body(req: IncomingMessage, limit: number) {
  const parts: Buffer[] = [];
  let n = 0;
  for await (const c of req) { n += c.length; if (n > limit) throw new Error("too large"); parts.push(c); }
  return JSON.parse(Buffer.concat(parts).toString("utf8"));
}
async function store(x: unknown) {
  const { run, base } = readUpload(x);
  await mkdir(DIR, { recursive: true });
  const path = join(DIR, fileName(run));
  const old = await readFile(path, "utf8").then(JSON.parse).catch(e => { if (e.code !== "ENOENT") throw e; return null; });
  const s = base ? await extend(run, old?.session, base) : run.session;
  if (!s) throw new Error("stale");
  if (old && (size(old.session) > size(s) || (size(old.session) === size(s) && old.session.done))) return; // never replace a run with a shorter copy of it
  if (!old && (await readdir(DIR)).length >= MAX_FILES) throw new Error("full");
  const tmp = `${path}.tmp`;
  await writeFile(tmp, JSON.stringify({ name: run.name, saved: new Date().toISOString(), session: s }, null, 1));
  await rename(tmp, path);
}
async function practice(x: any, profile: boolean) {
  valid(x?.user == null);
  const name = displayName(x?.name), path = personPath(DIR, name);
  const p = profile ? readProfile(x) : null, attempts = profile ? [] : readAttempts(x);
  await mkdir(DIR, { recursive: true });
  const files = await readdir(DIR);
  if (files.length >= MAX_FILES && !files.some(f => join(DIR, f) === path)) throw new Error("full");
  savePractice(path, name, attempts, p?.profile, p?.profileAt);
}
let queue: Promise<unknown> = Promise.resolve(); // one at a time: two sends of the same run must not cross
export const handle: Connect.NextHandleFunction = async (req: IncomingMessage, res: ServerResponse, next) => {
  const path = req.url?.split("?")[0];
  if (path === "/api/copy") { res.setHeader("content-type", "application/json"); res.end("[]"); return; } // texts are only edited on Cloudflare
  if (path === "/api/me" || path === "/api/classes" || path === "/api/draft" || path === "/api/wipe") {
    res.setHeader("cache-control","no-store");
    if (path !== "/api/me" || req.method !== "GET") { res.statusCode = path === "/api/me" ? 405 : 404; res.end(); return; }
    res.setHeader("content-type","application/json");
    res.end(JSON.stringify({ providers: [], user: null }));
    return;
  }
  if (path !== "/api/results" && path !== "/api/attempts" && path !== "/api/profile") return next();
  const profile = path === "/api/profile";
  res.setHeader("cache-control", "no-store");
  if (req.method === "GET" && path !== "/api/results") {
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify(profile ? { profile: null, profileAt: 0 } : { attempts: [], since: 0, more: false }));
    return;
  }
  const end = (code: number) => { res.statusCode = code; res.end(); };
  // only this app's own pages: other sites cannot send JSON here without a matching origin
  if (req.method !== (profile ? "PUT" : "POST") || req.headers["content-type"]?.split(";")[0].trim() !== "application/json" || req.headers.origin !== `http://${req.headers.host}`) return end(403);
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
