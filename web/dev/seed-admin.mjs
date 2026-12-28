// Fills a local database with made-up students for the admin page, and prints how to open it signed in.
//   npm run build
//   node dev/seed-admin.mjs <empty folder> [port]        then run the two commands it prints
// Everything in it is invented. Never point it at the real database.
import { createHmac } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { weekStart } from "../src/class-data.ts";
import { Engine } from "../src/engine.ts";
import { full, prepare, probeNodes } from "../src/data.ts";
const [dir, port = "8799"] = process.argv.slice(2), secret = "local-test-only-0123456789abcdef0123456789";
const pub = new URL("../public/", import.meta.url), read = (p) => JSON.parse(readFileSync(new URL(p, pub), "utf8")), g = prepare(read("graph.json"));
let r = 7; const rnd = () => (r = (r * 48271) % 2147483647) / 2147483647, str = (x) => `'${String(x).replaceAll("'", "''")}'`;
const now = Date.now(), DAY = 864e5, qs = new Map(), questions = (id) => { const f = id.startsWith("m_") ? "_combo" : id.split(".")[0]; if (!qs.has(f)) qs.set(f, full(read(`q/${f}.json`))); return qs.get(f).find((q) => q.id === id); };
const people = [["Pengelola Uji", 9, 0, 0], ["Ayu Lestari", 6.5, 25, 40], ["Bagas Wicaksono Prabowo Kusumadinata", 4, 25, 12], ["Citra Maharani", 2.6, 22, 230], ["Dimas", 3.4, 7, 0], ["Eka Putri Handayani", 0, 0, 0], ["Fajar Nugroho", 5.2, 25, 3]];
const out = [], day = (n) => new Date(now - n * DAY).toISOString();
people.forEach(([name, level, tests, answers], i) => {
  const id = `u${i}`;
  out.push(`INSERT INTO user VALUES (${str(id)},${str(name)},${str(`${name.toLowerCase().replace(/ /g, ".")}@contoh.test`)},1,NULL,${str(day(20))},${str(day(20))});`, `INSERT INTO account(id,accountId,providerId,userId,createdAt,updatedAt) VALUES (${str("a" + i)},${str("g" + i)},'google',${str(id)},${str(day(20))},${str(day(20))});`);
  const out1 = (n) => (rnd() < (n.lv <= level ? 0.94 : 0.12) ? "right" : rnd() < 0.5 ? "skip" : "wrong"), started = now - (3 + i * 2) * DAY;
  if (tests) {
    const e = new Engine(probeNodes(g, { calc: 1 }), g.combos, { seed: i + 1 }), events = [];
    for (let k; events.length < tests && (k = e.next()); ) {
      const v = questions(k.q.id).v[0], o = out1(k.uses.map((u) => g.byId.get(u)).sort((a, b) => b.lv - a.lv)[0]);
      e.answer(k, o, undefined, 2e4); events.push({ q: k.q.id, uses: k.uses, out: o, guess: e.events.at(-1).guess, v: 0, item: v, ms: 2e4, ...("o" in v ? { choice: o === "right" ? 0 : 1 } : { typed: [o === "right" ? v.a[0] : "1"] }) });
    }
    out.push(`INSERT INTO run VALUES (${str(id)},${started},${i + 1},${events.length},${+(tests > 20)},${started + 9e5},${str(JSON.stringify({ seed: i + 1, started, done: tests > 20, calc: 1, events }))});`);
  }
  if (answers) out.push(`INSERT INTO practice(owner,account) VALUES (${str("u:" + id)},${str(id)});`);
  const near = g.nodes.filter((n) => Math.abs(n.lv - level) < 1.2 && n.les);
  for (let k = 0; k < answers; k++) {
    const n = near[Math.floor(k / 4) % near.length], q = n.qs.filter((x) => x.kind === "input" || x.kind === "mc")[0]; if (!q) continue;
    const vi = k % q.n, v = questions(q.id).v[vi], o = rnd() < 0.7 ? "right" : "wrong", t = Math.round(started + DAY + (k / answers) * (now - started - 1.2 * DAY));
    const a = { id: `s${i}-${k}`, t, q: q.id, v: vi, item: v, skills: [n.id], out: o, first: k % 5 ? o : "wrong", help: k % 5 ? 0 : 3, ...(k % 19 ? {} : { flagged: "uji" }), tries: 1, ms: 25000, mode: "practice", labelled: k % 2 === 0, ...("o" in v ? { pick: o === "right" ? 0 : 1 } : { typed: [o === "right" ? v.a[0] : "x+1"] }) };
    out.push(`INSERT INTO incoming_attempt(owner,id,body,version) VALUES (${str("u:" + id)},${str(a.id)},${str(JSON.stringify(a))},${str(q.id + ":" + vi)});`);
  }
});
out.push("INSERT INTO classroom VALUES ('ABCDEFGH23','u0','Kalkulus I'),('ABCDEFGH24','u1','Kalkulus II');",
  "INSERT INTO practice(owner,name,n) VALUES ('n:uji','Uji',18000);",
  "UPDATE practice SET refill_at=unixepoch()+240 WHERE account='u3';");
for (const student of ["u1", "u2", "u3"]) {
  const gaps = [{ skill: g.nodes[1].id }, { skill: g.nodes[2].id }];
  out.push(`INSERT INTO member(code,student) VALUES ('ABCDEFGH23',${str(student)});`,
    `INSERT INTO summary VALUES (${str(student)},${weekStart(now)},${str(JSON.stringify(gaps))},'[]',${now});`);
}
const token = "localtesttoken0123456789abcdefgh";
out.push(`INSERT INTO session(id,expiresAt,token,createdAt,updatedAt,userId) VALUES ('s0',${str(day(-20))},${str(token)},${str(day(0))},${str(day(0))},'u0');`);
mkdirSync(dir, { recursive: true });
const sql = resolve(join(dir, "seed.sql")); writeFileSync(sql, out.join("\n"));
writeFileSync(join(dir, "cookie.txt"), `better-auth.session_token=${encodeURIComponent(`${token}.${createHmac("sha256", secret).update(token).digest("base64")}`)}`);
const at = `--persist-to ${resolve(dir)}`;
console.log(`npx wrangler d1 migrations apply DB --local ${at} && npx wrangler d1 execute DB --local ${at} --file ${sql}`);
console.log(`npx wrangler dev --port ${port} ${at} --var BASE_URL:http://localhost:${port} --var AUTH_SECRET:${secret} --var GOOGLE_CLIENT_ID:x --var GOOGLE_CLIENT_SECRET:x --var ADMINS:u0`);
console.log(`cookie for http://localhost:${port}: ${join(dir, "cookie.txt")}`);
