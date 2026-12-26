import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { MAX_ATTEMPTS } from "../results-format.ts";
import type { Attempt, Profile } from "../src/learn/types.ts";

/** One atomic, private SQLite file per person. No read/replace of a semester of work. */
export function personPath(dir: string, name: string, account?: string) {
  const key = account ? "u:" + account : "n:" + name.normalize("NFC").toLowerCase();
  return join(dir, "practice-" + createHash("sha256").update(key).digest("hex") + ".sqlite");
}
export function savePractice(path: string, name: string, attempts: Attempt[], profile?: Profile, profileAt = 0, account?: string) {
  const db = new DatabaseSync(path);
  try {
    db.exec(`BEGIN IMMEDIATE;
      CREATE TABLE IF NOT EXISTS person (id INTEGER PRIMARY KEY, name TEXT, account TEXT, profile TEXT, profile_at INTEGER);
      CREATE TABLE IF NOT EXISTS attempt (id TEXT PRIMARY KEY, body TEXT NOT NULL);`);
    db.prepare(`INSERT INTO person VALUES(1,?,?,?,?) ON CONFLICT(id) DO UPDATE SET profile=excluded.profile,
      profile_at=excluded.profile_at WHERE person.profile_at < excluded.profile_at`)
      .run(name, account ?? null, profile ? JSON.stringify(profile) : null, profileAt);
    const insert = db.prepare("INSERT OR IGNORE INTO attempt VALUES (?,?)");
    for (const a of attempts) insert.run(a.id, JSON.stringify(a));
    if (Number(db.prepare("SELECT count(*) n FROM attempt").get()!.n) > MAX_ATTEMPTS) throw new Error("full");
    db.exec("COMMIT");
  } finally { db.close(); }
}
