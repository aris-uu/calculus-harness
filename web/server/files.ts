import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import { resolve, sep } from "node:path";
import { MAX_ATTEMPTS } from "../results-format.ts";
import type { Attempt, Profile } from "../src/learn/types.ts";

/** One atomic, private SQLite file per person. No read/replace of a semester of work. */
export function personPath(dir: string, name: string, account?: string) {
  if (!dir || dir.includes("\0") || (!account && !name.trim())) throw new Error("invalid path");
  const key = account ? "u:" + account : "n:" + name.normalize("NFC").toLowerCase();
  const base = resolve(dir), out = resolve(base, "practice-" + createHash("sha256").update(key).digest("hex") + ".sqlite");
  if (!out.startsWith(base + sep)) throw new Error("invalid path");
  return out;
}
export function savePractice(path: string, name: string, attempts: Attempt[], profile?: Profile, profileAt = 0, account?: string) {
  const db = new DatabaseSync(path);
  try {
    db.exec(`PRAGMA foreign_keys = ON;
      BEGIN IMMEDIATE;
      CREATE TABLE IF NOT EXISTS person (id INTEGER PRIMARY KEY, name TEXT, account TEXT, profile TEXT, profile_at INTEGER);
      CREATE TABLE IF NOT EXISTS question_version (version TEXT PRIMARY KEY, item TEXT NOT NULL) WITHOUT ROWID;`);
    if (!db.prepare("SELECT 1 FROM sqlite_master WHERE name='attempt_record'").get()) {
      db.exec(`CREATE TABLE IF NOT EXISTS attempt (id TEXT PRIMARY KEY, body TEXT NOT NULL);
        ALTER TABLE attempt RENAME TO attempt_record;
        ALTER TABLE attempt_record ADD COLUMN version TEXT REFERENCES question_version(version);
        CREATE VIEW attempt AS SELECT a.id, CASE WHEN a.version IS NULL THEN a.body
          ELSE json_set(a.body,'$.item',json(q.item)) END AS body
          FROM attempt_record a LEFT JOIN question_version q ON q.version=a.version;`);
    }
    db.prepare(`INSERT INTO person VALUES(1,?,?,?,?) ON CONFLICT(id) DO UPDATE SET profile=excluded.profile,
      profile_at=excluded.profile_at WHERE person.profile_at < excluded.profile_at`)
      .run(name, account ?? null, profile ? JSON.stringify(profile) : null, profileAt);
    const snapshot = db.prepare("INSERT OR IGNORE INTO question_version VALUES (?,?)");
    const insert = db.prepare("INSERT INTO attempt_record VALUES (?,?,?)");
    const exists = db.prepare("SELECT 1 FROM attempt_record WHERE id=?");
    for (const { item, ...a } of attempts) {
      if (exists.get(a.id)) continue;
      const body = JSON.stringify(item), version = createHash("sha256").update(body).digest("base64");
      snapshot.run(version, body);
      insert.run(a.id, JSON.stringify(a), version);
    }
    if (!account && Number(db.prepare("SELECT count(*) n FROM attempt_record").get()!.n) > MAX_ATTEMPTS) throw new Error("full");
    db.exec("COMMIT");
  } catch (e) {
    try { db.exec("ROLLBACK"); } catch { /* not in transaction */ }
    throw e;
  } finally { db.close(); }
}
