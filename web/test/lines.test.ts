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

test("working can be incomplete, differently labelled, or one of several roots", () => {
  const eq: InputVariant = {p:"",a:["2","-2"],un:1,w:{solve:["x",["2","-2"]]}};
  assert.equal(line(eq,"(x-2)(x+2)=0").kind,"ok");
  assert.equal(line(eq,"x=-2").kind,"ok");
  assert.equal(finalLine(eq,rows("x=-2","x=2","")).kind,"done");
  assert.equal(line({p:"",a:["-1<x\\le 2"]},"-2<2x<=4").kind,"done");
  assert.equal(line({p:"",a:["-1<x\\le 2"]},"-2<2x<4").kind,"unsure");
  const d: InputVariant = {p:"",l:["$y'=$"],a:["2x"],w:{vals:[["y","x^2"],["y'","2x"]]},bad:[["x","power","Cek pangkat."]]};
  assert.equal(line(d,"y'=x+x=2x").kind,"done");
  assert.equal(line(d,"y'=3x=2x").kind,"unsure");
  assert.equal(line(d,"y=2x").kind,"side");
  assert.equal(line(d,"y'=2x+").kind,"nudge");
  assert.deepEqual(line(d,"y'=x"),{kind:"wrong",tag:"power",msg:"Cek pangkat."});
  assert.equal(line({p:"",a:["1/2"]},"0{,}5").kind,"done");
  assert.equal(line({p:"",a:["x"],pos:1},"\\sqrt{x^2}").kind,"done");
  assert.notEqual(line({p:"",a:["x"]},"\\sqrt{x^2}").kind,"done");
});

test("limits, curves, substitution, parts, bounds and constants", () => {
  const lim: InputVariant = {p:"",a:["1"],w:{lim:["\\sin(x)/x","x","0"]}};
  assert.equal(line(lim,"\\lim_{x\\to 0}\\sin(x)/x").kind,"ok");
  assert.equal(line(lim,"1").kind,"done");
  const circle: InputVariant = {p:"",a:["-x/y"],l:["$y'=$"],w:{curve:["x^2+y^2-4","-x/y","-4/y^3"]}};
  assert.equal(line(circle,"2x+2yy'=0").kind,"ok");
  assert.equal(line(circle,"dy/dx=-x/y").kind,"done");
  const sub: InputVariant = {p:"",a:["1/2"],w:{int:["2x^3","x","0","1"]}};
  assert.equal(line(sub,"u=x^2","du=2x dx").kind,"ok");
  assert.equal(line(sub,"u=x^2","\\int_0^1 u\\,du").kind,"ok");
  assert.equal(line(sub,"[x^4/2]_0^1").kind,"ok");
  assert.notEqual(line(sub,"[x^4/2]_0^2").kind,"ok");
  const parts: InputVariant = {p:"",a:["(x-1)e^x+C"],w:{int:["xe^x","x"]}};
  assert.equal(line(parts,"dv=e^x dx","v=e^x").kind,"ok");
  assert.equal(line(parts,"xe^x-\\int e^x dx").kind,"ok");
  assert.deepEqual(line(parts,"(x-1)e^x"),{kind:"nudge",code:"constant"});
  assert.equal(line(parts,"xe^x-e^x+K").kind,"done");
});

test("the final answer ends the question under the label of the last step", () => {
  const dir = new URL("../public/q/", import.meta.url), errors = new Set<string>();
  let count = 0;
  for (const file of readdirSync(dir)) for (const q of full(JSON.parse(readFileSync(new URL(file, dir), "utf8")))) for (const v of q.v) {
    if (!isInput(v) || !v.w || v.a.length !== 1 || v.l?.length) continue;
    const last = v.st?.findLast(s => s.a);
    if (!last?.l || last.a !== v.a[0]) continue;
    count++;
    const x = v.form === "decimal" ? String(evaluate(parse(v.a[0]),{})).replace(".",",") : v.a[0];
    if (checkLine(v,[{l:last.l,x}],0).kind !== "done") errors.add(q.id);
  }
  assert.ok(count > 1000);
  assert.deepEqual([...errors],[]);
});

test("a finished area ends the question, its strip does not", () => {
  const q = full(JSON.parse(readFileSync(new URL("../public/q/i_area_y.json", import.meta.url), "utf8"))).find(q => q.id === "i_area_y.3")!;
  const v = q.v.find(v => v.p.includes("x=5y")) as InputVariant;
  const work = [{l:"w(y)",x:"5y-y^2"},{l:"A",x:"\\frac{125}{6}"}];
  assert.equal(checkLine(v,work,0).kind,"ok");
  assert.equal(checkLine(v,work,1).kind,"done");
  assert.equal(checkLine(v,[{l:"w(y)",x:"\\frac{125}{6}"}],0).kind === "done",false);
});
