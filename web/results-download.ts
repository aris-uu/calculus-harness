// Copies the runs saved on Cloudflare into ../results, with your own Cloudflare login (npx wrangler login).
// npm run results            add "-- --local" for the database of `npm run cloud`
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileName, readRun } from "./results-format.ts";

const DIR = process.env.RESULTS_DIR ?? resolve(import.meta.dirname, "../results"), where = process.argv.includes("--local") ? "--local" : "--remote", PAGE = 20;
const sql = (q: string): any[] => {
  try {
    const out = execFileSync(process.execPath, [join(import.meta.dirname, "node_modules/wrangler/bin/wrangler.js"), "d1", "execute", "DB", where, "--json", "--command", q], { cwd: import.meta.dirname, encoding: "utf8", maxBuffer: 1e9, stdio: ["ignore", "pipe", "pipe"] });
    return JSON.parse(out.slice(out.indexOf("[")))[0].results;
  } catch (e: any) {
    const msg = `${e.stdout ?? ""}${e.stderr ?? ""}` || String(e);
    if (/no such table/i.test(msg)) return []; // nobody has finished a question yet
    console.error(msg); process.exit(1);
  }
};
const read = (path: string) => { try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; } };
mkdirSync(DIR, { recursive: true });
let fresh = 0, total = 0;
for (let last = 0; ; ) {
  const rows = sql(`SELECT rowid AS id, name, saved, session FROM runs WHERE rowid > ${last} ORDER BY rowid LIMIT ${PAGE}`);
  for (const r of rows) {
    last = r.id; total++;
    const run = readRun({ name: r.name, session: JSON.parse(r.session) }), path = join(DIR, fileName(run)), old = read(path);
    if (old && (old.session.events.length > run.session.events.length || (old.session.events.length === run.session.events.length && old.session.done === run.session.done))) continue;
    writeFileSync(path, JSON.stringify({ name: run.name, saved: new Date(r.saved).toISOString(), session: run.session }, null, 1));
    fresh++; console.log(fileName(run), `${run.session.events.length} answers${run.session.done ? "" : ", not finished"}`);
  }
  if (rows.length < PAGE) break;
}
console.log(`${fresh} new or updated, ${total} in all: ${DIR}`);
