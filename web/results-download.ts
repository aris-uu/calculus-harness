// Copies the runs saved on Cloudflare into ../results, with your own Cloudflare login (npx wrangler login).
// npm run results            add "-- --local" for the database of `npm run cloud`
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileName, readRun, size } from "./results-format.ts";
import { personPath, savePractice } from "./server/files.ts";

const DIR = process.env.RESULTS_DIR ?? resolve(import.meta.dirname, "../results"), where = process.argv.includes("--local") ? "--local" : "--remote", PAGE = 20;
const sql = (q: string): any[] => {
  try {
    const out = execFileSync(process.execPath, [join(import.meta.dirname, "node_modules/wrangler/bin/wrangler.js"), "d1", "execute", "DB", where, "--json", "--command", q], { cwd: import.meta.dirname, encoding: "utf8", maxBuffer: 1e9, stdio: ["ignore", "pipe", "pipe"] });
    return JSON.parse(out.slice(out.indexOf("[")))[0].results;
  } catch (e: any) {
    const msg = `${e.stdout ?? ""}${e.stderr ?? ""}` || String(e);
    if (/no such table/i.test(msg)) return []; // nobody has finished a question yet
    console.error("Database export failed"); process.exit(1);
  }
};
const int = (v: unknown) => { if (typeof v !== "number" || !Number.isSafeInteger(v) || v < 0) throw new Error("invalid cursor"); return v; };
const read = (path: string) => { try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; } };
mkdirSync(DIR, { recursive: true });
let fresh = 0, total = 0;
/** `query` gives id, name, saved, session and, for people who signed in, email and way ("google" or "microsoft"). */
function copy(query: (after: number) => string) {
  for (let last = 0; ; ) {
    const rows = sql(`${query(last)} LIMIT ${PAGE}`);
    for (const r of rows) {
      last = int(r.id); total++;
      const run = readRun({ name: r.name, session: JSON.parse(r.session) }), path = join(DIR, fileName(run)), old = read(path);
      if (old && (size(old.session) > size(run.session) || (size(old.session) === size(run.session) && old.session.done === run.session.done))) continue;
      writeFileSync(path, JSON.stringify({ name: run.name, ...(r.email ? { email: r.email, way: r.way } : {}), saved: new Date(r.saved).toISOString(), session: run.session }, null, 1));
      fresh++;
    }
    if (rows.length < PAGE) break;
  }
}
copy((n) => `SELECT rowid AS id, name, saved, session FROM runs WHERE rowid > ${n} ORDER BY rowid`);
copy((n) => `SELECT run.rowid AS id, u.name, u.email, (SELECT providerId FROM account WHERE userId = u.id) AS way, run.saved, run.session FROM run JOIN "user" u ON u.id = run.user_id WHERE run.rowid > ${n} ORDER BY run.rowid`);
// Use the same private per-person format as the PC server, including profiles without attempts.
for (let last = 0; ; ) {
  const people = sql(`SELECT p.rowid AS cursor,p.account,coalesce(u.name,p.name) AS name,p.profile,p.profile_at
    FROM practice p LEFT JOIN user u ON u.id=p.account WHERE p.rowid>${last} ORDER BY p.rowid LIMIT ${PAGE}`);
  for (const p of people) {
    last = int(p.cursor);
    const path = personPath(DIR, p.name, p.account);
    for (let seq = 0; ; ) {
      const rows = sql(`SELECT seq,body FROM attempt WHERE owner=(SELECT owner FROM practice WHERE rowid=${last})
        AND seq>${seq} ORDER BY seq LIMIT ${PAGE}`);
      savePractice(path, p.name, rows.map(r => JSON.parse(r.body)), p.profile && JSON.parse(p.profile), p.profile_at, p.account);
      if (rows.length < PAGE) break;
      seq = int(rows.at(-1).seq);
    }
  }
  if (people.length < PAGE) break;
}
console.log(`${fresh} new or updated runs, ${total} runs in all. Practice export complete.`);
