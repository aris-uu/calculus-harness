// Dev and preview server only: stores each probe in ../results on this computer, one JSON file per run.
// It only accepts results. Nothing here lists or returns them, so other people on the network cannot read them.
import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import { join, resolve } from "node:path";
import type { Connect, Plugin } from "vite";
import { MAX_BYTES, fileName, readRun } from "./results-format.ts";

const DIR = process.env.RESULTS_DIR ?? resolve(import.meta.dirname, "../results");
const MAX_FILES = 5000;

async function body(req: IncomingMessage) {
  const parts: Buffer[] = [];
  let n = 0;
  for await (const c of req) { n += c.length; if (n > MAX_BYTES) throw new Error("too large"); parts.push(c); }
  return JSON.parse(Buffer.concat(parts).toString("utf8"));
}
async function store(x: unknown) {
  const run = readRun(x), s = run.session;
  await mkdir(DIR, { recursive: true });
  const path = join(DIR, fileName(run));
  const old = await readFile(path, "utf8").then(JSON.parse).catch(() => null);
  if (old?.session.events.length > s.events.length) return; // never replace a run with a shorter copy of it
  if (!old && (await readdir(DIR)).length >= MAX_FILES) throw new Error("full");
  const tmp = `${path}.tmp`;
  await writeFile(tmp, JSON.stringify({ name: run.name, saved: new Date().toISOString(), session: s }, null, 1));
  await rename(tmp, path);
}
let queue: Promise<unknown> = Promise.resolve(); // one at a time: two sends of the same run must not cross
const handle: Connect.NextHandleFunction = async (req: IncomingMessage, res: ServerResponse) => {
  const end = (code: number) => { res.statusCode = code; res.end(); };
  // only this app's own pages: other sites cannot send JSON here without a matching origin
  if (req.method !== "POST" || !req.headers["content-type"]?.startsWith("application/json") || req.headers.origin !== `http://${req.headers.host}`) return end(403);
  try {
    const x = await body(req);
    const job = queue.then(() => store(x));
    queue = job.catch(() => {});
    await job;
    end(204);
  } catch (e) { console.error("[results]", (e as Error).message); end(400); }
};
export const results = (): Plugin => ({
  name: "results",
  configureServer: (s) => { s.middlewares.use("/api/results", handle); },
  configurePreviewServer: (s) => { s.middlewares.use("/api/results", handle); },
});
