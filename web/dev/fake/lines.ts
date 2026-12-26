import type { InputVariant } from "../../src/data.ts";
import { response, sameValue, stepOf } from "../../src/coach.ts";
import type { Line } from "../../src/learn/types.ts";
import type { LineVerdict } from "../../src/lines.ts";
import { check, parse } from "../../src/math.ts";
const bare = (l: string) => l.replace(/[$\s=]/g, "");
export function checkLine(v: InputVariant, lines: Line[], i: number): LineVerdict {
  const { l, x } = lines[i];
  try { parse(x); } catch (e) { return { kind: "nudge", code: (e as { code?: string }).code ?? "syntax" }; }
  if (/\\sin\s*x\^/.test(x)) return { kind: "ask", text: "Maksudmu?", options: [["$\\sin(x^2)$", x.replace(/\\sin\s*x\^\{?2\}?/, "\\sin(x^2)")], ["$(\\sin x)^2$", x.replace(/\\sin\s*x\^\{?2\}?/, "(\\sin x)^2")]] };
  const last = bare(v.l?.[0] ?? ""), val = v.w?.vals?.find(([k]) => bare(k) === bare(l));
  if (!l || bare(l) === last) { const r = check(v, [x]); if (r.kind === "right") return { kind: "done" }; if (r.kind === "nudge" && r.code !== "finish") return { kind: "nudge", code: r.code }; if (r.kind === "nudge") return { kind: "ok" }; }
  if (val && sameValue(val[1], x)) return { kind: "ok" };
  if (val && v.w?.vals?.some(([, y]) => sameValue(y, x))) return { kind: "side", text: `Apakah ini masih $${bare(l)}$?` };
  const step = v.st ? v.st.findIndex((s) => s.l && bare(s.l) === bare(l)) : -1;
  if (v.w?.curve && step < 0) return { kind: "unsure" };
  const b = response(v, [x]);
  void stepOf;
  return { kind: "wrong", ...(b ? { tag: b.tag, msg: b.msg } : {}), ...(step >= 0 ? { step } : {}) };
}
