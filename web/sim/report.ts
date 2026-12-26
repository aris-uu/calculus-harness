// Runs sim/run.ts, at most 3 processes at a time, and averages.
// node sim/report.ts [batches=2] [students per batch=10] [questions=40] [mean ability=3.1] [particles] [policies=combo,single,random] [first seed=0]
import { execFile } from "node:child_process";
const [b = "2", n = "10", q = "40", mu = "3.1", parts = "0", pols = "combo,single,random", s0 = "0"] = process.argv.slice(2);
const go = (a: string[]) => new Promise<any>((ok, no) => execFile(process.execPath, [import.meta.dirname + "/run.ts", ...a], { maxBuffer: 1e9 }, (e, o) => (e ? no(e) : ok(JSON.parse(o)))));
const jobs = pols.split(",").flatMap((p) => Array.from({ length: +b }, (_, i) => [n, q, p, String(+s0 + i), mu, parts])), all: any[] = [];
await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift()); ) all.push(await go(j)); }));
const mean = (x: number[]) => { x = x.filter((v) => v === v); return x.reduce((a, c) => a + c, 0) / x.length; };
for (const p of pols.split(",")) {
  const rs = all.filter((r) => r.policy === p), T: number[][][] = rs.flatMap((r) => r.T), C: string[] = all[0].COL, D = C.indexOf("done");
  console.log(`\n${p}, mean ability ${mu}: ${T.length} students, ${mean(rs.map((r) => r.ms)).toFixed(0)} ms per question (slowest ${Math.max(...rs.map((r) => r.maxms)).toFixed(0)})`);
  console.log("asked", ...C.map((c) => c.padStart(11)));
  const row = (name: string, rows: number[][]) => console.log(name.padEnd(5), ...C.map((c, j) => (mean(rows.map((x) => x[j])) * (c === "units" || c === "gain" ? 1 : 100)).toFixed(c === "gain" ? 2 : 1).padStart(11)));
  for (const k of [0, 5, 8, 10, 12, 15, 18, 20, 25, 30, 40, 50].filter((k) => k <= +q)) row(String(k), T.map((t) => t[Math.min(k, t.length - 1)]));
  const sm = rs.flatMap((r) => r.same as number[][]);
  console.log(`rebuilt from events: mean change in p ${mean(sm.map((x) => x[0])).toFixed(3)} (between two rebuilds ${mean(sm.map((x) => x[1])).toFixed(3)}), skills called differently ${(100 * mean(sm.map((x) => x[2]))).toFixed(1)}%`);
  if (p !== "random") {
    const at = T.map((t) => { const k = t.findIndex((r) => r[D]); return k < 0 ? t.length - 1 : k; }), s = [...at].sort((a, b) => a - b), f = (x: number) => s[Math.floor(x * (s.length - 1))];
    row("stop", T.map((t, i) => t[at[i]]));
    console.log(`stops after ${mean(at).toFixed(1)} questions on average; 10%: ${f(0.1)}, median ${f(0.5)}, 90%: ${f(0.9)}, most ${f(1)}`);
  }
}
