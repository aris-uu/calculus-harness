// worker.ts checks membership in ADMINS on every request.
import type { Env } from "../auth.ts";
import { fields, integer, key, str, valid } from "../results-format.ts";
import { codePattern, weekStart } from "../src/class-data.ts";

/** Account ids, not emails: ids are ours and never change hands. */
export const isAdmin = (env: Env, id: string | null | undefined) => !!id && (env.ADMINS ?? "").split(/[\s,]+/).filter(Boolean).includes(id);
const PAGE = 200;
const DAY = 86400000;

// Project only the fields used by the learner model. Older rows have the item inline.
const LIGHT = `SELECT a.seq,json_set(json_remove(a.body,'$.typed','$.lines','$.unknown','$.flagged'),'$.item',
  json_patch(json_object('p','','st',json((SELECT json_group_array(json_object('k',value->>'k'))
    FROM json_each(coalesce(q.item,a.body->'item'),'$.st')))),
    CASE WHEN json_type(coalesce(q.item,a.body->'item'),'$.o') IS NULL THEN '{}' ELSE '{"o":[]}' END)) AS body
  FROM attempt_record a LEFT JOIN question_version q ON q.version=a.version`;

async function analytics(db: Env["DB"]) {
  const now = Date.now(), today = Math.floor(now / DAY) * DAY;
  // Activity counts accounts. Practice outcomes include name-only uploads too.
  const [users, totals, days, skills, reports] = await db.batch([
    db.prepare(`WITH activity AS (
      SELECT u.id,coalesce(max(r.saved),0) AS saved,coalesce(max(r.done),0) AS done,
        coalesce((SELECT max(a.body->>'t') FROM attempt_record a WHERE a.owner=p.owner),0) AS practiced
      FROM user u LEFT JOIN practice p ON p.account=u.id LEFT JOIN run r ON r.user_id=u.id GROUP BY u.id)
      SELECT count(*) AS students,count(*) FILTER (WHERE max(saved,practiced)>=?) AS active7d,
        count(*) FILTER (WHERE max(saved,practiced)>=?) AS active30d,count(*) FILTER (WHERE done) AS diagnosticDone FROM activity`)
      .bind(now - 7 * DAY, now - 30 * DAY),
    db.prepare(`SELECT count(*) AS attempts,avg((body->>'out')='right') AS accuracy,
      avg((body->>'first')='right') AS firstTryAccuracy FROM attempt_record`),
    db.prepare(`SELECT strftime('%Y-%m-%d',CAST(body->>'t' AS INTEGER)/1000,'unixepoch') AS day,
      count(*) AS attempts,sum((body->>'out')='right') AS right,sum((body->>'first')='right') AS firstRight
      FROM attempt_record WHERE (body->>'t')>=? AND (body->>'t')<? GROUP BY day`).bind(today - 13 * DAY, today + DAY),
    db.prepare(`WITH stats AS (
      SELECT k.value AS skill,count(*) AS attempts,sum((a.body->>'first')='right') AS firstRight,
        sum((a.body->>'help')>=3) AS helped,avg(a.body->>'help') AS avgHelp,
        count(json_type(a.body,'$.flagged')) AS flagged
      FROM attempt_record a,json_each(a.body,'$.skills') k GROUP BY k.value),
      hardest AS (SELECT * FROM stats WHERE attempts>=3 ORDER BY 1.0*firstRight/attempts,attempts DESC,skill LIMIT 12),
      assisted AS (SELECT * FROM stats WHERE helped>0 ORDER BY helped DESC,avgHelp DESC,skill LIMIT 10)
      SELECT 'hard' AS kind,* FROM hardest UNION ALL SELECT 'help' AS kind,* FROM assisted`),
    db.prepare(`SELECT k.value AS skill,a.body->>'q' AS q,count(*) AS count
      FROM attempt_record a,json_each(a.body,'$.skills') k WHERE json_type(a.body,'$.flagged') IS NOT NULL
      GROUP BY skill,q ORDER BY count DESC,skill,q LIMIT 10`),
  ]);
  const byDay = new Map(days.results.map((r: any) => [r.day, r]));
  const daily = Array.from({ length: 14 }, (_, i) => {
    const day = new Date(today - (13 - i) * DAY).toISOString().slice(0, 10);
    return byDay.get(day) ?? { day, attempts: 0, right: 0, firstRight: 0 };
  });
  const hardestSkills = [], mostHelped = [];
  for (const { kind, skill, attempts, firstRight, helped, flagged, avgHelp } of skills.results) {
    if (kind === "hard") hardestSkills.push({ skill, attempts, firstRight, helped, flagged });
    else mostHelped.push({ skill, attempts, helped, avgHelp });
  }
  return { summary: { ...users.results[0], ...totals.results[0] }, daily, hardestSkills, mostHelped, flagged: reports.results };
}

async function classrooms(db: Env["DB"]) {
  const week = weekStart();
  const { results } = await db.prepare(`SELECT c.code,c.title,c.teacher AS teacherId,u.name AS teacherName,u.email AS teacherEmail,
    count(m.student) AS members,count(s.student) AS activeSummaries,
    (SELECT json_group_array(json_object('skill',skill,'n',n)) FROM (
      SELECT g.value->>'skill' AS skill,count(*) AS n FROM member m2 JOIN summary s2 USING(student),json_each(s2.gaps) g
      WHERE m2.code=c.code AND s2.week=? GROUP BY skill ORDER BY n DESC,skill LIMIT 5)) AS topGaps
    FROM classroom c JOIN user u ON u.id=c.teacher LEFT JOIN member m ON m.code=c.code
    LEFT JOIN summary s ON s.student=m.student AND s.week=?
    GROUP BY c.code ORDER BY members DESC,c.title,c.code`).bind(week, week).all();
  return { classes: results.map((r: any) => ({ ...r, topGaps: JSON.parse(r.topGaps) })) };
}

// Only fixed schema identifiers enter the query. Bytes count payloads, excluding indexes and metadata.
const payloads: Record<string, string[]> = {
  user: [], session: [], account: [], run: ["session"], runs: ["session"], practice: ["profile"],
  attempt_record: ["body"], question_version: ["item"], draft: ["body"], classroom: [], member: [],
  summary: ["gaps", "ready"], join_limit: [],
};
const tableStats = Object.entries(payloads).map(([name, cols]) => {
  const bytes = cols.map(col => `coalesce(sum(length(CAST(${col} AS BLOB))),0)`).join("+") || "NULL";
  return `SELECT '${name}' AS name,count(*) AS rows,${bytes} AS bytes FROM "${name}"`;
});

async function database(db: Env["DB"]) {
  // D1 limits the terms of a compound SELECT. Batch the individual counts instead.
  const [versions, limits, guests, accounts, ...counts] = await db.batch([
    db.prepare(`SELECT count(*) AS versionedAttempts,coalesce(sum(length(CAST(q.item AS BLOB))),0) AS itemBytes
      FROM attempt_record a JOIN question_version q ON q.version=a.version`),
    db.prepare(`SELECT account,u.name,u.email,n AS attempts,refill_at AS refillAt,refill_at-unixepoch() AS secondsLeft
      FROM practice p JOIN user u ON u.id=p.account WHERE account IS NOT NULL AND refill_at>unixepoch()
      ORDER BY refill_at DESC,account LIMIT 25`),
    db.prepare(`SELECT owner,name,n AS attempts FROM practice WHERE account IS NULL AND n>=15000 ORDER BY n DESC,owner LIMIT 25`),
    db.prepare(`SELECT account,u.name,u.email,n AS attempts FROM practice p JOIN user u ON u.id=p.account
      WHERE account IS NOT NULL ORDER BY n DESC,account LIMIT 10`),
    ...tableStats.map(query => db.prepare(query)),
  ]);
  const tables = counts.map(r => r.results[0]);
  const { rows: totalAttempts, bytes: attemptRecordBytes } = tables.find((r: any) => r.name === "attempt_record");
  const { rows: uniqueVersions, bytes: questionVersionBytes } = tables.find((r: any) => r.name === "question_version");
  const { versionedAttempts, itemBytes } = versions.results[0], estimatedInlineBytes = attemptRecordBytes + itemBytes;
  const estimatedSavedBytes = Math.max(0, estimatedInlineBytes - attemptRecordBytes - questionVersionBytes);
  const dedup = { totalAttempts, inlineAttempts: totalAttempts - versionedAttempts, versionedAttempts, uniqueVersions,
    attemptRecordBytes, questionVersionBytes, estimatedInlineBytes, estimatedSavedBytes,
    dedupRatio: estimatedInlineBytes ? estimatedSavedBytes / estimatedInlineBytes : 0 };
  const rateLimits = limits.results.map((r: any) => ({ ...r, throttled: r.secondsLeft > 200 }));
  return { tables, dedup, rateLimits, anonymousNearCap: guests.results, topAccounts: accounts.results };
}

/** GET: a JSON text or an object. POST: a status. */
export async function admin(db: Env["DB"], path: string, method: string, url: URL, x: any): Promise<object | string | number> {
  const sql = (q: string, ...args: unknown[]) => db.prepare(q).bind(...args);
  if (path === "/api/admin/people") {
    if (method !== "GET") return 405;
    const { results } = await sql(`SELECT u.id,u.name,u.email,(SELECT providerId FROM account WHERE userId=u.id LIMIT 1) AS way,
      coalesce(p.n,0) AS answers,
      max(coalesce((SELECT body->>'t' FROM attempt_record WHERE owner='u:'||u.id ORDER BY seq DESC LIMIT 1),0),coalesce((SELECT max(saved) FROM run WHERE user_id=u.id),0)) AS last,
      (SELECT session FROM run WHERE user_id=u.id ORDER BY started DESC LIMIT 1) AS run
      FROM user u LEFT JOIN practice p ON p.account=u.id ORDER BY last DESC,u.name`).all();
    return { people: results.map((r: any) => ({ ...r, run: r.run ? JSON.parse(r.run) : null })) };
  }
  if (path === "/api/admin/answers") {
    if (method !== "GET") return 405;
    const id = url.searchParams.get("id"), raw = url.searchParams.get("since") ?? "0", since = Number(raw);
    valid(key(id) && /^\d+$/.test(raw) && integer(since, Number.MAX_SAFE_INTEGER));
    const select = url.searchParams.has("full") ? "SELECT a.seq,a.body FROM attempt a" : LIGHT;
    const { results } = await sql(`${select} WHERE a.owner=? AND a.seq>? ORDER BY a.seq LIMIT ${PAGE}`, "u:" + id, since).all();
    return `{"attempts":[${results.map((r: any) => r.body).join(",")}],"since":${results.at(-1)?.seq ?? since},"more":${results.length === PAGE}}`;
  }
  if (path === "/api/admin/analytics") return method === "GET" ? analytics(db) : 405;
  if (path === "/api/admin/classes") return method === "GET" ? classrooms(db) : 405;
  if (path === "/api/admin/db") return method === "GET" ? database(db) : 405;
  if (path === "/api/admin/class/delete") {
    if (method !== "POST") return 405;
    valid(fields(x, "user code") && str(x.code, 16) && codePattern.test(x.code));
    return await sql("DELETE FROM classroom WHERE code=? RETURNING code", x.code).first() ? 204 : 404;
  }
  return 404;
}
