// Try-out page: ?q=<question id>&v=<n>. window.mi is the input; window.audit() checks every key of every question.
import "@fontsource-variable/roboto-flex";
import "../src/base.css";
import { render } from "lit";
import { check, evaluate, parse, type InputVariant } from "../src/math.ts";
import { mountMathInput, type MathInput } from "../src/mathinput.ts";
import { text } from "../src/tex.ts";
import { applyTheme } from "../src/theme.ts";

applyTheme();
const app = document.getElementById("app")!, w = window as any;
const load = (f: string) => fetch(`/q/${f}.json`).then((r) => r.json());
let mi: MathInput | undefined;
async function show(id: string, n = 0) {
  mi?.destroy();
  const v: InputVariant = (await load(id.startsWith("m_") ? "_combo" : id.split(".")[0])).find((q: any) => q.id === id).v[n];
  app.innerHTML = `<main style="padding:24px 16px;display:grid;gap:24px;width:100%;max-width:600px;margin:auto"><p class="title-l"></p><div></div></main>`;
  render(text(v.p), app.querySelector("p")!);
  w.log = [];
  w.v = v;
  w.mi = mi = mountMathInput(app.querySelector("main div")!, v, {
    onSubmit() { const r = check(v, mi!.values()); w.log.push(r); if (r.kind === "nudge") mi!.nudge(r.field, r.code); },
  });
  mi.focus(0);
}
w.show = show;
/** Puts the key of every variant in a math-field and checks what comes back. */
w.audit = async (from = 0, to = 1e9) => {
  const g = await load("../graph"), ids: string[] = ["_combo", ...g.nodes.map((n: any) => n.id)].slice(from, to), bad: any[] = [];
  const mf = document.createElement("math-field") as any;
  document.body.append(mf);
  let n = 0;
  for (const id of ids) {
    const qs = await load(id).catch(() => []);
    for (const q of qs) if (q.kind === "input") for (const v of q.v) {
      n++;
      const typed = v.a.map((key: string) => { const a = v.form === "decimal" ? String(evaluate(parse(key), {})).replace(".", "{,}") : key; mf.setValue(""); mf.insert(a, { format: "latex" }); return mf.getValue("latex"); });
      const r = check(v, typed);
      if (r.kind !== "right") bad.push([q.id, v.a, typed, r]);
    }
    await new Promise((r) => setTimeout(r));
  }
  mf.remove();
  return { files: ids.length, n, bad: bad.length, first: bad.slice(0, 10) };
};
const tap = (k: string) => {
  const b = document.querySelector<HTMLElement>(`.mi-key[data-k="${k}"]`);
  if (!b) throw new Error("no key " + k);
  const r = b.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, pointerId: 1 };
  b.dispatchEvent(new PointerEvent("pointerdown", o));
  b.dispatchEvent(new PointerEvent("pointerup", o));
};
w.tap = (s: string) => { s.split(" ").forEach(tap); return mi!.values(); };
/** The key presses for an answer: a structure is opened, filled and left with the right arrow. */
function presses(tex: string): string[] {
  const t = tex.replace(/\{,\}/g, ",").replace(/\\left|\\right/g, "").match(/\\[a-zA-Z]+|[^\s\\]/g) ?? [];
  let i = 0;
  const group = (): string[] => { if (t[i] !== "{") return one(); i++; const o: string[] = []; while (t[i] !== "}") o.push(...one()); i++; return o; };
  const one = (): string[] => {
    const c = t[i++];
    if (c === "{") { i--; return group(); }
    if (c === "\\frac") { const a = group(); return ["frac", ...a, "right", ...group(), "right"]; }
    if (c === "\\sqrt") return ["root", ...group(), "right"];
    if (c === "^") return ["pow", ...group(), "right"];
    if (["\\sin", "\\cos", "\\tan", "\\ln"].includes(c)) {
      let p: string[] = [];
      if (t[i] === "^") { i++; p = ["pow", ...group(), "right"]; }
      const a = group(); // "(" … ")"
      return [c.slice(1), ...p, ...(p.length ? [] : []), ...a.slice(a[0] === "(" ? 1 : 0)];
    }
    return [c.startsWith("\\") ? (c === "\\cdot" ? "*" : c.slice(1)) : c];
  };
  const out: string[] = [];
  while (i < t.length) out.push(...one());
  return out;
}
/** Types the key of the first versions of every question with taps on our keys. */
w.typeAll = async (from = 0, to = 1e9, per = 2) => {
  const g = await load("../graph"), ids: string[] = ["_combo", ...g.nodes.map((n: any) => n.id)].slice(from, to), bad: any[] = [];
  let n = 0;
  for (const id of ids) for (const q of await load(id).catch(() => [])) if (q.kind === "input") for (const v of q.v.slice(0, per)) {
    mi?.destroy();
    mi = mountMathInput(app.querySelector("main div")!, v, { onSubmit() {} });
    const ks: string[][] = [];
    try {
      v.a.forEach((a: string, j: number) => { mi!.focus(j); const k = presses(v.form === "decimal" ? String(evaluate(parse(a), {})).replace(".", ",") : a); ks.push(k); k.forEach(tap); });
      const r = check(v, mi.values());
      n++;
      if (r.kind !== "right") bad.push([q.id, v.a, ks.map((k) => k.join(" ")), mi.values(), r]);
    } catch (e) { bad.push([q.id, v.a, String(e)]); }
    await new Promise((r) => setTimeout(r));
  }
  return { n, bad: bad.length, first: bad.slice(0, 12) };
};
const p = new URLSearchParams(location.search);
show(p.get("q") ?? "b_fac_tri.1", Number(p.get("v") ?? 0));
