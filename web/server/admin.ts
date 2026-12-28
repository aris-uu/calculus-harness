// The admin page's data. worker.ts lets nobody in here who is not listed in the ADMINS secret.
import type { Env } from "../auth.ts";
import { fields, integer, str, valid } from "../results-format.ts";
import { fault, MAX_TEXT } from "../src/copy.ts";

/** Account ids, not emails: ids are ours and never change hands. */
export const isAdmin = (env: Env, id: string | null | undefined) => !!id && (env.ADMINS ?? "").split(/[\s,]+/).includes(id);
export const edits = async (db: Env["DB"]) => (await db.prepare("SELECT at,was,now FROM edit ORDER BY t").all()).results;

// What the learner model reads of an answer (src/learn/model.ts), without the question, the working and the typed text: about a quarter of the size.
const LIGHT = `json_set(json_remove(body,'$.typed','$.lines','$.unknown','$.flagged'),'$.item',json_object('p','','st',
  json((SELECT json_group_array(json_object('k',value->>'k')) FROM json_each(body,'$.item.st')))))`;
const LIGHT_CHOICE = `json_set(${LIGHT},'$.item.o',json('[]'))`;
const PAGE = 200;

/** GET: a JSON text or an object. POST: a status. */
export async function admin(db: Env["DB"], path: string, method: string, url: URL, x: any): Promise<object | string | number> {
  const sql = (q: string, ...args: unknown[]) => db.prepare(q).bind(...args);
  if (path === "/api/admin/people") {
    if (method !== "GET") return 405;
    const { results } = await sql(`SELECT u.id,u.name,u.email,(SELECT providerId FROM account WHERE userId=u.id LIMIT 1) AS way,
      coalesce(p.n,0) AS answers,
      max(coalesce((SELECT body->>'t' FROM attempt WHERE owner='u:'||u.id ORDER BY seq DESC LIMIT 1),0),coalesce((SELECT max(saved) FROM run WHERE user_id=u.id),0)) AS last,
      (SELECT session FROM run WHERE user_id=u.id ORDER BY started DESC LIMIT 1) AS run
      FROM user u LEFT JOIN practice p ON p.account=u.id ORDER BY last DESC,u.name`).all();
    return { people: results.map((r: any) => ({ ...r, run: r.run ? JSON.parse(r.run) : null })) };
  }
  if (path === "/api/admin/answers") {
    if (method !== "GET") return 405;
    const id = url.searchParams.get("id"), raw = url.searchParams.get("since") ?? "0", since = Number(raw);
    valid(str(id, 100) && /^\d+$/.test(raw) && integer(since, Number.MAX_SAFE_INTEGER));
    const body = url.searchParams.has("full") ? "body" : `CASE WHEN json_type(body,'$.item.o') IS NULL THEN ${LIGHT} ELSE ${LIGHT_CHOICE} END`;
    const { results } = await sql(`SELECT seq,${body} AS body FROM attempt WHERE owner=? AND seq>? ORDER BY seq LIMIT ${PAGE}`, "u:" + id, since).all();
    return `{"attempts":[${results.map((r: any) => r.body).join(",")}],"since":${results.at(-1)?.seq ?? since},"more":${results.length === PAGE}}`;
  }
  if (path === "/api/admin/edits") return method === "GET" ? edits(db) : 405;
  if (path === "/api/admin/edit") {
    if (method !== "POST") return 405;
    valid(fields(x, "user at was now") && str(x.at, 100) && /^[\w:.-]+$/.test(x.at) && str(x.was, MAX_TEXT) && x.was && (x.now === null || str(x.now, MAX_TEXT)));
    if (x.now === null || x.now === x.was) await sql("DELETE FROM edit WHERE at=? AND was=?", x.at, x.was).run();
    else {
      valid(!fault(x.was, x.now));
      await sql("INSERT INTO edit(at,was,now,t) VALUES (?,?,?,?) ON CONFLICT(at,was) DO UPDATE SET now=excluded.now,t=excluded.t", x.at, x.was, x.now, Date.now()).run();
    }
    return 204;
  }
  return 404;
}
