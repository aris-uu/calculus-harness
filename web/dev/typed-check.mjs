// Every question of the drills as it is asked there: its answer must count, and no wrong option may.   node dev/typed-check.mjs
import { readFileSync } from "node:fs";
const { typed } = await import("../src/typed.ts"), { check } = await import("../src/math.ts");
const read = f => JSON.parse(readFileSync(new URL(`../public/${f}.json`, import.meta.url), "utf8"));
let n = 0, bad = 0;
for (const s of read("graph").nodes) if (s.auto) {
  let ways = 0;
  for (const q of read(`q/${s.id}`)) if (s.auto.q.includes(q.id)) for (const v of q.v) {
    const x = typed(q, v);
    if (!x) continue;
    ways++;
    n++;
    const say = m => { if (bad++ < 25) console.log(q.id, x.p, JSON.stringify(m)); };
    if (x.o) { if (q.kind !== "mc") say("not typed"); continue; } // stays a choice
    const r = check(x, x.a);
    if (r.kind !== "right") say([x.a, r]);
    for (const [w] of x.bad ?? []) if (check(x, [w]).kind === "right") say(["accepts", w]);
  }
  if (!ways) { bad++; console.log("no questions left:", s.id); }
}
console.log(n, "questions,", bad, "problems");
