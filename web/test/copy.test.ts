// Texts edited on the admin page: every template finds its own finished texts and no others, and a change keeps the numbers.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { apply, eachText, fault, holes, put, reword, tied, values } from "../src/copy.ts";
import { full, type Question } from "../src/data.ts";
import { figuresIn, trusted } from "../src/figures.ts";
import { strings } from "../server/strings.ts";

const pub = new URL("../public/", import.meta.url), read = (p: string) => JSON.parse(readFileSync(new URL(p, pub), "utf8"));

test("templates and values", () => {
  const was = "Turunkan $#a#x^#n#$, lalu $#a#$.", v = values(was, "Turunkan $3x^2$, lalu $3$.")!;
  assert.deepEqual([...v], [["#a#", "3"], ["#n#", "2"]]);
  assert.equal(put("Pangkat $#n#$ dari $#a#x$", v), "Pangkat $2$ dari $3x$");
  assert.equal(values(was, "Turunkan $3x^2$, lalu $4$."), null); // one name, one value
  assert.equal(values("Hitung $#a#$.", "Hitung $3$ dan $4$."), null); // a value stays inside its formula
  assert.equal(reword("Hitung $3$.", [{ at: "", was: "Hitung $#a#$.", now: "Berapa $#a#$? \\$& $1" }]), "Berapa $3$? \\$& $1");
  assert.equal(fault("a $#x#$", "b $#x#$"), null); assert.equal(fault("a $#x#$", "b"), null);
  assert.equal(fault("a $#x#$", "b $#x$"), "hole"); assert.equal(fault("a", "b $x"), "dollar"); assert.equal(fault("a", " "), "empty"); assert.equal(fault("a", "<b>x"), "markup"); assert.equal(fault("a", "$x < y$"), null);
});

test("every template in the editor finds its own built texts, and nearly all can be changed in the app", (t) => {
  const texts: Record<string, [number, string, string][]> = read("texts.json"), bad: string[] = [], locked: string[] = [];
  let n = 0;
  for (const f of readdirSync(new URL("q/", pub))) for (const q of full(read(`q/${f}`)) as Question[]) {
    const [at, k] = q.id.split("."), mine = [...new Set((texts[at] ?? []).filter((e) => e[0] === +k).map((e) => e[2]))], some = { ...q, v: q.v.slice(0, 12) };
    if (!mine.length) bad.push(`${q.id}: no texts`);
    const free = mine.filter((w) => !tied(some, w, mine) || (locked.push(`${q.id}: ${w}`), false)), same = JSON.stringify(some);
    n += mine.length;
    if (JSON.stringify(apply(structuredClone(some), free.map((w) => ({ at: q.id, was: w, now: w })))) !== same) bad.push(`${q.id}: changes without an edit`);
  }
  for (const f of readdirSync(new URL("l/", pub))) { const at = f.replace(".json", ""), l = read(`l/${f}`); for (const k of ["idea", "rule", "trap"]) if (l[k] && !texts[at].some((e) => !e[0] && e[1] === k && e[2] === l[k])) bad.push(`${at}: ${k} is not in the editor`); }
  t.diagnostic(`${n} texts, ${locked.length} locked`);
  assert.equal(bad.length, 0, `${bad.length}\n` + bad.slice(0, 40).join("\n")); assert.ok(n > 10000); assert.ok(locked.length < n / 50, locked.join("\n"));
});

test("a change reaches its own question only", () => {
  const make = () => [{ id: "a.1", kind: "mc", v: [{ p: "Pilih $2$", o: ["Ya", "<svg>Ya"], m: ["", "Ya"], st: [{ d: "Ya", x: "Ya" }] }] }, { id: "b.1", kind: "input", v: [{ p: "Pilih $2$", a: ["Ya"], bad: [["Ya", "", "Ya"]] }] }] as any;
  const out = apply(make(), [{ at: "a.1", was: "Ya", now: "Benar" }, { at: "a.1", was: "Pilih $#k#$", now: "Ambil $#k#$" }]);
  assert.deepEqual(out[0].v[0], { p: "Ambil $2$", o: ["Benar", "<svg>Ya"], m: ["", "Benar"], st: [{ d: "Benar", x: "Benar" }] }); assert.deepEqual(out[1], make()[1]);
  assert.deepEqual(apply(make(), [{ at: "b.1", was: "Ya", now: "Benar" }])[1].v[0], { p: "Pilih $2$", a: ["Ya"], bad: [["Ya", "", "Benar"]] }); // answers stay
  assert.equal(apply({ idea: "Ya", ex: "a.1" }, [{ at: "a", was: "Ya", now: "Benar" }], "a").idea, "Benar");
});

test("interface texts are found", () => {
  const all = strings(new URL("../src", import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
  assert.ok(all.length > 400); assert.deepEqual(all.find((x) => x[0] === "Kembali")?.[1], "Back"); assert.ok(all.every(([a, b]) => a && b && !holes(a).length));
});

test("uploaded figures are only drawn if they are ours", () => {
  const own = figuresIn({ v: [{ f: "<svg>1</svg>", o: ["<svg>2</svg>", "x"] }] }), evil = "<svg onload=alert(1)>";
  assert.deepEqual(trusted({ p: "a", f: "<svg>1</svg>", o: ["<svg>2</svg>", evil, "x < 3"] }, own, "?"), { p: "a", f: "<svg>1</svg>", o: ["<svg>2</svg>", "?", "x < 3"] });
  for (const f of [evil, "<img src=x onerror=alert(1)>", 5, [evil]]) assert.ok(!("f" in trusted({ p: "a", f } as object, own, "?")));
  assert.deepEqual(trusted({ l: [evil], st: [{ x: evil }] }, own, "?"), { l: ["?"], st: [{ x: "?" }] });
});
