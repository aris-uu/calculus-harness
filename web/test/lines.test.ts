import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { full, isInput, type InputVariant } from "../src/data.ts";
import { checkLine, finalLine } from "../src/lines.ts";
import { evaluate, parse } from "../src/math.ts";

const rows = (...xs: string[]) => xs.map(x => ({l:"", x}));
const line = (v: InputVariant, ...xs: string[]) => checkLine(v, rows(...xs), xs.length-1);

test("worked lines, answers, equivalent rewrites and known mistakes across the course", t => {
  const dir = new URL("../public/q/", import.meta.url);
  let count = 0, steps = 0, mistakes = 0, seed = 421;
  const errors: string[] = [];
  for (const file of readdirSync(dir)) {
    const qs = full(JSON.parse(readFileSync(new URL(file, dir), "utf8")));
    for (const q of qs) for (const v of q.v) {
      if (!isInput(v)) continue;
      count++;
      const work = (v.st ?? []).map(s => ({l:"", x:s.x}));
      for (const [i, row] of work.entries()) {
        steps++;
        const r = checkLine(v, work, i);
        if (r.kind !== "ok" && r.kind !== "done") errors.push(q.id+" step "+row.x+" "+r.kind);
      }
      const answer = v.a.map((x,i) => ({l:v.l?.[i] ?? "", x:v.form === "decimal" ? String(evaluate(parse(x),{})).replace(".",",") : x}));
      const result = finalLine(v,answer);
      if (result.kind !== "done") errors.push(q.id+" answer "+JSON.stringify(answer)+" "+JSON.stringify(result));
      for (const [x] of v.bad ?? []) {
        mistakes++;
        if (finalLine(v,[{...answer[0],x},...answer.slice(1)]).kind === "done") errors.push(q.id+" mistake "+x);
      }
      for (const {l,x} of answer) {
        const n = 1 + ((seed = seed * 16807 % 2147483647) % 17);
        const rewrite = n%2 ? "(("+x+")+"+n+")-"+n : n+"("+x+")/"+n;
        if (checkLine(v,[{l,x:rewrite}],0).kind === "wrong") errors.push(q.id+" rewrite "+rewrite);
      }
    }
  }
  t.diagnostic(JSON.stringify({count,steps,mistakes}));
  assert.ok(count);
  assert.equal(errors.length,0,errors.slice(0,15).join("\n"));
});
