import type { Env } from "../auth.ts";
import { displayName, fields, integer, key, valid } from "../results-format.ts";
import { codePattern, weekStart, type Summary } from "../src/class-data.ts";

function summary(x: any): Summary {
  valid(fields(x, "week gaps ready") && x.week === weekStart() && Array.isArray(x.ready) && x.ready.length <= 96 &&
    x.ready.every(key) && new Set(x.ready).size === x.ready.length && Array.isArray(x.gaps) && x.gaps.length <= 32);
  const seen = new Set();
  for (const g of x.gaps) {
    valid(fields(g, "skill example") && key(g.skill) && !seen.has(g.skill));
    seen.add(g.skill);
    // Only references into the public answer bank can cross accounts. No free text.
    const e = g.example;
    if (e !== undefined) valid(fields(e, "q v bad") && typeof e.q === "string" && /^\w{1,80}\.\d{1,4}$/.test(e.q) &&
      integer(e.v, 10000) && integer(e.bad, 255));
  }
  return x;
}

export async function classes(db: Env["DB"], id: string, method: string, x: any) {
  const sql = (q: string, ...args: unknown[]) => db.prepare(q).bind(...args);
  if (method === "GET") {
    const rows = await sql(`SELECT code,title,1 AS owner,NULL AS alias FROM classroom WHERE teacher=?
      UNION ALL SELECT code,title,0,alias FROM member JOIN classroom USING(code) WHERE student=? ORDER BY title`, id, id).all();
    return { rooms: rows.results.map((r: any) => ({ ...r, owner: !!r.owner })) };
  }
  const allowed = new Map([["create","title"],["summary","summary"],["join","code alias"],["lookup","code"],["leave","code"],["report","code"],["delete","code"]]);
  valid(method === "POST" && allowed.has(x?.action) && fields(x, "user action " + allowed.get(x.action)));
  if (x.action === "create") {
    const title = displayName(x.title);
    const code = Array.from(crypto.getRandomValues(new Uint8Array(10)), b => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
    const row = await sql(`INSERT INTO classroom(code,title,teacher) SELECT ?,?,?
      WHERE (SELECT count(*) FROM classroom WHERE teacher=?) < 12 RETURNING code`, code, title, id, id).first();
    return row ?? 409;
  }
  if (x.action === "summary") {
    const s = summary(x.summary);
    await sql(`INSERT INTO summary(student,week,gaps,ready,updated)
      SELECT ?,?,?,?,? WHERE EXISTS (SELECT 1 FROM member WHERE student=?)
      ON CONFLICT(student) DO UPDATE SET week=excluded.week,gaps=excluded.gaps,ready=excluded.ready,updated=excluded.updated
      WHERE summary.updated<=excluded.updated`, id, s.week, JSON.stringify(s.gaps), JSON.stringify(s.ready), Date.now(), id).run();
    return 204;
  }
  const code = x.code;
  valid(typeof code === "string" && codePattern.test(code));
  if (x.action === "delete") {
    return await sql("DELETE FROM classroom WHERE code=? AND teacher=? RETURNING code", code, id).first() ? 204 : 404;
  }
  if (x.action === "leave") {
    await sql("DELETE FROM member WHERE code=? AND student=?", code, id).run();
    return 204;
  }
  if (x.action === "join" || x.action === "lookup") {
    // Per account, shared by lookup and join. Unknown/full/own rooms look alike.
    const limit = await sql(`INSERT INTO join_limit VALUES (?,?,1) ON CONFLICT(student) DO UPDATE SET
      window=excluded.window,n=CASE WHEN window=excluded.window THEN n+1 ELSE 1 END RETURNING n`, id, Math.floor(Date.now()/600000)).first();
    if (limit.n > 24) return 429;
    if (x.action === "lookup") {
      return await sql("SELECT title, name AS teacher FROM classroom JOIN user ON teacher=id WHERE code=? AND teacher<>?", code, id).first() ?? 404;
    }
    const alias = x.alias === null ? null : displayName(x.alias);
    const joined = await sql(`INSERT INTO member(code,student,alias)
      SELECT code,?,? FROM classroom WHERE code=? AND teacher<>?
      AND (SELECT count(*) FROM member WHERE student=?) < 12 AND (SELECT count(*) FROM member WHERE code=?) < 300
      ON CONFLICT DO NOTHING RETURNING code`, id, alias, code, id, id, code).first();
    return joined ?? 404;
  }
  valid(x.action === "report");
  if (!await sql("SELECT 1 FROM classroom WHERE code=? AND teacher=?", code, id).first()) return 404;
  const from = " FROM member m JOIN summary s ON s.student=m.student";
  const [gaps, topics, people] = await db.batch([
    sql(`SELECT g.value->>'skill' AS skill,count(*) AS n,min(g.value->>'example') AS example
      ${from},json_each(s.gaps) g WHERE code=? AND week=? GROUP BY skill HAVING count(*)>=5 ORDER BY n DESC,skill LIMIT 5`, code, weekStart()),
    sql(`SELECT t.value AS topic,count(*) AS n ${from},json_each(s.ready) t WHERE code=? GROUP BY topic HAVING count(*)>=5 ORDER BY n DESC,topic`, code),
    sql(`SELECT alias,ready,CASE WHEN week=? THEN (SELECT json_group_array(value->>'skill') FROM json_each(s.gaps))
      ELSE '[]' END AS gaps ${from} WHERE code=? AND alias IS NOT NULL ORDER BY alias`, weekStart(), code),
  ]);
  return {
    groups: gaps.results.map((r: any) => ({ skill: r.skill, n: r.n, ...(r.example ? { example: JSON.parse(r.example) } : {}) })),
    topics: topics.results,
    people: people.results.map((r: any) => ({ alias: r.alias, gaps: JSON.parse(r.gaps), ready: JSON.parse(r.ready) })),
  };
}
