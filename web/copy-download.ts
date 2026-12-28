// Brings the texts changed on the admin page into content/edits.json, with your own Cloudflare login; the next content build uses them.
// npm run copy            add "-- --local" for the database of `npm run cloud`
// Changes to interface texts are only listed: they are written in web/src.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Edit } from "./src/copy.ts";

const where = process.argv.includes("--local") ? "--local" : "--remote", path = resolve(import.meta.dirname, "../content/edits.json");
const out = execFileSync(process.execPath, [join(import.meta.dirname, "node_modules/wrangler/bin/wrangler.js"), "d1", "execute", "DB", where, "--json", "--command", "SELECT at,was,now FROM edit ORDER BY t"], { cwd: import.meta.dirname, encoding: "utf8", maxBuffer: 1e8, stdio: ["ignore", "pipe", "inherit"] });
const rows: Edit[] = JSON.parse(out.slice(out.indexOf("[")))[0].results, old: Edit[] = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
const all = [...old];
for (const e of rows.filter((e) => e.at !== "ui")) {
  const i = all.findIndex((x) => x.at === e.at && x.was === e.was);
  if (i < 0) all.push(e); else all[i] = e;
}
writeFileSync(path, JSON.stringify(all, null, 1) + "\n");
console.log(`${all.length} changed texts in content/edits.json, ${all.length - old.length} new. Now run: python content/build.py`);
for (const e of rows.filter((e) => e.at === "ui")) console.log(`src: "${e.was}" -> "${e.now}"`);
