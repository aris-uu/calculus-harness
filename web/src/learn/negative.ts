// Granular negative-number facts (magnitudes 1–9, exact division quotients 1–9),
// their generated questions, and prompt recovery for historical aggregate attempts.
import type { Question, Skill } from "../data.ts";
import type { NegativeFact } from "../heat-axis.ts";
import type { Attempt } from "./types.ts";

export interface NegativeSpec extends NegativeFact {
  group: "a_neg_add" | "a_neg_sub" | "a_neg_mul" | "a_neg_div";
  grid: [number, number];
  secs: number;
  title: string;
  ans: number;
  ways: { p: string; bad?: [string, string, string][] }[];
  step: { d: string; x: string };
}

export const NEGATIVE_GROUP: Record<string, "a_neg_add" | "a_neg_sub" | "a_neg_mul" | "a_neg_div"> = {
  "neg/add": "a_neg_add",
  "neg/sub": "a_neg_sub",
  "neg/mul": "a_neg_mul",
  "neg/div": "a_neg_div",
};

export const NEGATIVE_MAP: Record<string, "neg/add" | "neg/sub" | "neg/mul" | "neg/div"> = {
  a_neg_add: "neg/add",
  a_neg_add_same: "neg/add",
  a_neg_add_diff: "neg/add",
  a_neg_sub: "neg/sub",
  a_neg_sub_neg: "neg/sub",
  a_neg_mul: "neg/mul",
  a_neg_div: "neg/div",
};

export const NEGATIVE_SUB_LESSONS = new Set(["a_neg_add_same", "a_neg_add_diff", "a_neg_sub_neg"]);
export const OLD_NEGATIVE_SKILLS = new Set(Object.keys(NEGATIVE_MAP));

const badOf = (ans: number, rules: [number, string, string][]): [string, string, string][] => {
  const seen = new Set([String(ans)]), out: [string, string, string][] = [];
  for (const [w, tag, msg] of rules) {
    const s = String(w);
    if (!seen.has(s)) { seen.add(s); out.push([s, tag, msg]); }
  }
  return out;
};

const SPECS: NegativeSpec[] = [];
const BY_ID = new Map<string, NegativeSpec>();
const addSpec = (s: NegativeSpec) => { SPECS.push(s); BY_ID.set(s.id, s); };

// Addition: -a + b (81) and -a + (-b) with a <= b (45)
for (let a = 1; a <= 9; a++) {
  for (let b = 1; b <= 9; b++) {
    const ans = -a + b;
    const bad = badOf(ans, [
      [a - b, "a_neg_add_diff", "Periksa tanda hasil: ikuti tanda bilangan dengan nilai mutlak lebih besar."],
      [-(a + b), "a_neg_add_diff", "Tandanya berbeda, jadi kurangkan nilai mutlaknya, bukan dijumlahkan."],
      [a + b, "a_neg_add_diff", "Tandanya berbeda, jadi kurangkan nilai mutlaknya."],
    ]);
    addSpec({
      id: `a_neg_add_m${a}p${b}`, op: "+", left: -a, right: b, group: "a_neg_add", grid: [a, b], secs: 3.5,
      title: `−${a} + ${b}`, ans,
      ways: [{ p: `$-${a} + ${b}$`, bad }, { p: `$${b} + (-${a})$`, bad }],
      step: { d: "Jumlahkan dua bilangan berbeda tanda.", x: `-${a} + ${b} = ${ans}` },
    });
  }
}
for (let a = 1; a <= 9; a++) {
  for (let b = a; b <= 9; b++) {
    const ans = -(a + b);
    const bad = badOf(ans, [
      [a + b, "a_neg_add_same", "Dua bilangan negatif yang dijumlahkan menghasilkan bilangan negatif."],
      [-(b - a), "a_neg_add_same", "Tandanya sama (keduanya negatif), jadi jumlahkan nilai mutlaknya."],
    ]);
    const ways = [{ p: `$-${a} + (-${b})$`, bad }];
    if (a !== b) ways.push({ p: `$-${b} + (-${a})$`, bad });
    addSpec({
      id: `a_neg_add_m${a}pm${b}`, op: "+", left: -a, right: -b, group: "a_neg_add", grid: [10 + a, b], secs: 3.5,
      title: `−${a} + (−${b})`, ans, ways,
      step: { d: "Jumlahkan dua bilangan negatif.", x: `-${a} + (-${b}) = ${ans}` },
    });
  }
}

// Subtraction: a - b (a < b, 36), -a - b (81), a - (-b) (81), -a - (-b) (81)
for (let a = 1; a <= 8; a++) {
  for (let b = a + 1; b <= 9; b++) {
    const ans = a - b;
    const bad = badOf(ans, [
      [b - a, "a_neg_sub", `Karena ${a} < ${b}, hasilnya negatif.`],
      [-(a + b), "a_neg_sub", "Cari selisihnya lalu beri tanda negatif."],
    ]);
    addSpec({
      id: `a_neg_sub_${a}m${b}`, op: "-", left: a, right: b, group: "a_neg_sub", grid: [a, b], secs: 3.5,
      title: `${a} − ${b}`, ans,
      ways: [{ p: `$${a} - ${b}$`, bad }],
      step: { d: "Kurangkan bilangan lebih kecil dengan bilangan lebih besar.", x: `${a} - ${b} = ${ans}` },
    });
  }
}
for (let a = 1; a <= 9; a++) {
  for (let b = 1; b <= 9; b++) {
    const ans = -a - b;
    const bad = badOf(ans, [
      [a + b, "a_neg_sub", "Kedua suku negatif, sehingga hasilnya negatif."],
      [b - a, "a_neg_sub", `-${a} - ${b} sama dengan -${a} + (-${b}), bukan selisihnya.`],
      [a - b, "a_neg_sub", `-${a} - ${b} sama dengan -${a} + (-${b}), bukan selisihnya.`],
    ]);
    addSpec({
      id: `a_neg_sub_m${a}m${b}`, op: "-", left: -a, right: b, group: "a_neg_sub", grid: [10 + a, b], secs: 3.5,
      title: `−${a} − ${b}`, ans,
      ways: [{ p: `$-${a} - ${b}$`, bad }],
      step: { d: "Kurangi bilangan negatif dengan bilangan positif.", x: `-${a} - ${b} = ${ans}` },
    });
  }
}
for (let a = 1; a <= 9; a++) {
  for (let b = 1; b <= 9; b++) {
    const ans = a + b;
    const bad = badOf(ans, [
      [a - b, "a_neg_sub_neg", "Mengurangi bilangan negatif sama dengan menjumlahkan."],
      [-(a + b), "a_neg_sub_neg", `Mengurangi -${b} berarti menambah ${b}, sehingga hasilnya positif.`],
    ]);
    addSpec({
      id: `a_neg_sub_${a}mm${b}`, op: "-", left: a, right: -b, group: "a_neg_sub", grid: [20 + a, b], secs: 3.5,
      title: `${a} − (−${b})`, ans,
      ways: [{ p: `$${a} - (-${b})$`, bad }],
      step: { d: "Ubah pengurangan bilangan negatif menjadi penjumlahan.", x: `${a} - (-${b}) = ${a} + ${b} = ${ans}` },
    });
  }
}
for (let a = 1; a <= 9; a++) {
  for (let b = 1; b <= 9; b++) {
    const ans = -a + b;
    const bad = badOf(ans, [
      [-(a + b), "a_neg_sub_neg", `Mengurangi -${b} sama dengan menambah ${b}.`],
      [a - b, "a_neg_sub_neg", "Periksa tanda hasil setelah mengubah menjadi penjumlahan."],
    ]);
    addSpec({
      id: `a_neg_sub_m${a}mm${b}`, op: "-", left: -a, right: -b, group: "a_neg_sub", grid: [30 + a, b], secs: 3.5,
      title: `−${a} − (−${b})`, ans,
      ways: [{ p: `$-${a} - (-${b})$`, bad }],
      step: { d: "Ubah pengurangan bilangan negatif menjadi penjumlahan.", x: `-${a} - (-${b}) = -${a} + ${b} = ${ans}` },
    });
  }
}

// Multiplication: -a * b (81) and -a * (-b) with a <= b (45)
for (let a = 1; a <= 9; a++) {
  for (let b = 1; b <= 9; b++) {
    const ans = -a * b;
    const bad = badOf(ans, [
      [a * b, "a_neg_mul_sign", "Satu faktor negatif dan satu positif menghasilkan bilangan negatif."],
    ]);
    addSpec({
      id: `a_neg_mul_m${a}x${b}`, op: "*", left: -a, right: b, group: "a_neg_mul", grid: [a, b], secs: 3.5,
      title: `−${a} × ${b}`, ans,
      ways: [{ p: `$(-${a}) \\times ${b}$`, bad }, { p: `$${b} \\times (-${a})$`, bad }],
      step: { d: "Kalikan bilangan berbeda tanda sehingga hasilnya negatif.", x: `(-${a}) \\times ${b} = ${ans}` },
    });
  }
}
for (let a = 1; a <= 9; a++) {
  for (let b = a; b <= 9; b++) {
    const ans = a * b;
    const bad = badOf(ans, [
      [-a * b, "a_neg_mul_sign", "Hasil kali dua bilangan negatif adalah positif."],
    ]);
    const ways = [{ p: `$(-${a}) \\times (-${b})$`, bad }];
    if (a !== b) ways.push({ p: `$(-${b}) \\times (-${a})$`, bad });
    addSpec({
      id: `a_neg_mul_m${a}xm${b}`, op: "*", left: -a, right: -b, group: "a_neg_mul", grid: [10 + a, b], secs: 3.5,
      title: `−${a} × (−${b})`, ans, ways,
      step: { d: "Hasil kali dua bilangan negatif adalah positif.", x: `(-${a}) \\times (-${b}) = ${ans}` },
    });
  }
}

// Division: -c / b (81), c / (-b) (81), -c / (-b) (81) for divisor b and quotient q in 1..9
for (let q = 1; q <= 9; q++) {
  for (let b = 1; b <= 9; b++) {
    const c = q * b;
    const badNeg = badOf(-q, [
      [q, "a_neg_div", "Dua bilangan berbeda tanda yang dibagi menghasilkan bilangan negatif."],
    ]);
    addSpec({
      id: `a_neg_div_m${q}d${b}`, op: "/", left: -c, right: b, group: "a_neg_div", grid: [q, b], secs: 4,
      title: `−${c} ÷ ${b}`, ans: -q,
      ways: [{ p: `$(-${c}) \\div ${b}$`, bad: badNeg }, { p: `$\\dfrac{-${c}}{${b}}$`, bad: badNeg }],
      step: { d: "Bagi bilangan negatif dengan bilangan positif.", x: `(-${c}) \\div ${b} = ${-q}` },
    });
    addSpec({
      id: `a_neg_div_${q}dm${b}`, op: "/", left: c, right: -b, group: "a_neg_div", grid: [10 + q, b], secs: 4,
      title: `${c} ÷ (−${b})`, ans: -q,
      ways: [{ p: `$${c} \\div (-${b})$`, bad: badNeg }, { p: `$\\dfrac{${c}}{-${b}}$`, bad: badNeg }],
      step: { d: "Bagi bilangan positif dengan bilangan negatif.", x: `${c} \\div (-${b}) = ${-q}` },
    });
    const badPos = badOf(q, [
      [-q, "a_neg_div", "Hasil bagi dua bilangan negatif adalah positif."],
    ]);
    addSpec({
      id: `a_neg_div_m${q}dm${b}`, op: "/", left: -c, right: -b, group: "a_neg_div", grid: [20 + q, b], secs: 4,
      title: `−${c} ÷ (−${b})`, ans: q,
      ways: [{ p: `$(-${c}) \\div (-${b})$`, bad: badPos }, { p: `$\\dfrac{-${c}}{-${b}}$`, bad: badPos }],
      step: { d: "Hasil bagi dua bilangan negatif adalah positif.", x: `(-${c}) \\div (-${b}) = ${q}` },
    });
  }
}

export const negativeFacts: NegativeFact[] = SPECS.map(({ id, op, left, right }) => ({ id, op, left, right }));

export function negativeSkills(): Skill[] {
  return SPECS.map((s): Skill => {
    const qIds = s.ways.map((_, i) => `${s.id}.${i + 1}`);
    return {
      id: s.id,
      kind: "skill",
      strand: "A",
      title: s.title,
      en: s.title,
      req: [s.group],
      lv: s.op === "+" || s.op === "*" ? 1.6 : 1.8,
      conf: [],
      topic: "negative",
      qs: qIds.map(id => ({ id, kind: "input", n: 1, opts: 0, steps: true })),
      auto: { q: qIds, s: s.secs, group: s.group, grid: s.grid, probe: false },
    };
  });
}

export function negativeQuestions(id: string): Question[] | undefined {
  const s = BY_ID.get(id);
  if (!s) return undefined;
  return s.ways.map((w, i): Question => ({
    id: `${s.id}.${i + 1}`,
    kind: "input",
    space: 1,
    v: [{ p: w.p, a: [String(s.ans)], ...(w.bad?.length ? { bad: w.bad } : {}), st: [s.step] }],
  }));
}

export function negativeFactsFor(id: string): string[] | undefined {
  if (id === "neg/add" || id === "a_neg_add") return SPECS.filter(s => s.op === "+").map(s => s.id);
  if (id === "a_neg_add_diff") return SPECS.filter(s => s.op === "+" && s.right > 0).map(s => s.id);
  if (id === "a_neg_add_same") return SPECS.filter(s => s.op === "+" && s.right < 0).map(s => s.id);
  if (id === "neg/sub" || id === "a_neg_sub") return SPECS.filter(s => s.op === "-").map(s => s.id);
  if (id === "a_neg_sub_neg") return SPECS.filter(s => s.op === "-" && s.right < 0).map(s => s.id);
  if (id === "neg/mul" || id === "a_neg_mul") return SPECS.filter(s => s.op === "*").map(s => s.id);
  if (id === "neg/div" || id === "a_neg_div") return SPECS.filter(s => s.op === "/").map(s => s.id);
  return undefined;
}

const in19 = (n: number) => Number.isInteger(n) && n >= 1 && n <= 9;

/** Recovers the canonical granular negative fact id from a saved math prompt, if magnitudes are 1–9. */
export function parseNegativePrompt(prompt: string): string | undefined {
  const m = /\$([^$]+)\$/.exec(prompt);
  if (!m) return undefined;
  const s = m[1].replace(/[−–]/g, "-").replace(/\s+/g, "");
  let x: RegExpExecArray | null;

  // Division: \dfrac{A}{B}, \frac{A}{B}, or A \div B
  if ((x = /^\\d?frac\{(-?\d+)\}\{(-?\d+)\}$/.exec(s)) || (x = /^\(?(-?\d+)\)?\\div\(?(-?\d+)\)?$/.exec(s))) {
    const l = +x[1], r = +x[2];
    if (!r || l % r !== 0) return undefined;
    const q = Math.abs(l / r), b = Math.abs(r);
    if (!in19(q) || !in19(b)) return undefined;
    if (l < 0 && r > 0) return `a_neg_div_m${q}d${b}`;
    if (l > 0 && r < 0) return `a_neg_div_${q}dm${b}`;
    if (l < 0 && r < 0) return `a_neg_div_m${q}dm${b}`;
    return undefined;
  }

  // Multiplication: (-a)\times b, a\times(-b), (-a)\times(-b), (-a)(b), a(-b), (-a)(-b), or \cdot
  if ((x = /^\(?(-?\d+)\)?(?:\\times|\\cdot)\(?(-?\d+)\)?$/.exec(s)) || (x = /^(?:\((-?\d+)\)|(\d+))\((-?\d+)\)$/.exec(s))) {
    const l = +(x[1] ?? x[2]), r = +(x[3] ?? x[2]);
    const a = Math.abs(l), b = Math.abs(r);
    if (!in19(a) || !in19(b)) return undefined;
    if (l < 0 && r > 0) return `a_neg_mul_m${a}x${b}`;
    if (l > 0 && r < 0) return `a_neg_mul_m${b}x${a}`;
    if (l < 0 && r < 0) return `a_neg_mul_m${Math.min(a, b)}xm${Math.max(a, b)}`;
    return undefined;
  }

  // Addition: -a + b, a + (-b), -a + (-b)
  if ((x = /^\(?(-?\d+)\)?\+\(?(-?\d+)\)?$/.exec(s))) {
    const l = +x[1], r = +x[2], a = Math.abs(l), b = Math.abs(r);
    if (!in19(a) || !in19(b)) return undefined;
    if (l < 0 && r > 0) return `a_neg_add_m${a}p${b}`;
    if (l > 0 && r < 0) return `a_neg_add_m${b}p${a}`;
    if (l < 0 && r < 0) return `a_neg_add_m${Math.min(a, b)}pm${Math.max(a, b)}`;
    return undefined;
  }

  // Subtraction: a - b (a < b), -a - b, a - (-b), -a - (-b)
  if ((x = /^\(?(-?\d+)\)?-\((-?\d+)\)$/.exec(s)) || (x = /^\(?(-?\d+)\)?-(\d+)$/.exec(s))) {
    const l = +x[1], r = +x[2], a = Math.abs(l), b = Math.abs(r);
    if (!in19(a) || !in19(b)) return undefined;
    if (l > 0 && r > 0 && l < r) return `a_neg_sub_${a}m${b}`;
    if (l < 0 && r > 0) return `a_neg_sub_m${a}m${b}`;
    if (l > 0 && r < 0) return `a_neg_sub_${a}mm${b}`;
    if (l < 0 && r < 0) return `a_neg_sub_m${a}mm${b}`;
    return undefined;
  }

  return undefined;
}

/** Recovers a granular negative fact id from a historical attempt recorded under an aggregate a_neg_* skill. */
export function recoveredNegativeId(a: Pick<Attempt, "skills" | "item">): string | undefined {
  if (a.skills.length !== 1 || !OLD_NEGATIVE_SKILLS.has(a.skills[0])) return undefined;
  const p = a.item && "p" in a.item ? a.item.p : undefined;
  return typeof p === "string" ? parseNegativePrompt(p) : undefined;
}
