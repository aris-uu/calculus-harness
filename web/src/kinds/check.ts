// Is the answer to a question without typing right? Pure: runs in Node too. What each kind's value looks like is said here.
import type { ChoiceVariant, FlawVariant, GraphVariant, LineVariant, MatchVariant, OrderVariant, SignsVariant, TapVariant, Variant } from "../data.ts";
import type { QKind } from "../engine.ts";
import { L } from "../i18n.ts";

/** out, the skill a known mistake reveals, and the response to it. */
export interface KindVerdict { out: "right" | "wrong"; tag?: string; msg?: string }
/** [from, to, from included, to included]; null is infinity. */
export type Interval = [number | null, number | null, boolean, boolean];
/** mc, flaw: number of the option or line as in the content.  tap: names.  order: numbers of the items in the list, items first, then extra.
 *  match: for each left side the number of its right side.  signs: rows as in the content.  numline: intervals.
 *  graph: point [x, y]; x: x-values; slope: number; region: interval numbers. */
export interface KindValue { mc: number; flaw: number; tap: string[]; order: number[]; match: number[]; signs: { s: string; z: string }[]; numline: Interval[]; graph: number | number[] }

const EPS = 1e-9;
const right: KindVerdict = { out: "right" };
const wrong = (tag?: string, msg?: string): KindVerdict => ({ out: "wrong", ...(tag ? { tag } : {}), ...(msg ? { msg } : {}) });
const sameSet = <T>(a: T[], b: T[]) => a.length === b.length && a.every((x) => b.includes(x));

/** Sorted, touching pieces joined, empty ones dropped: [1,2) ∪ [2,3] is [1,3]. */
export function joined(v: Interval[]): Interval[] {
  const s = v.map(([a, b, p, q]): Interval => [a, b, a !== null && p, b !== null && q])
    .filter(([a, b, p, q]) => a === null || b === null || a < b || (a === b && p && q))
    .sort((x, y) => (x[0] ?? -Infinity) - (y[0] ?? -Infinity) || Number(y[2]) - Number(x[2]));
  const out: Interval[] = [];
  for (const [a, b, p, q] of s) {
    const l = out.at(-1);
    if (!l) { out.push([a, b, p, q]); continue; }
    const end = l[1] ?? Infinity, from = a ?? -Infinity;
    if (from < end || (from === end && (l[3] || p))) {
      const to = b ?? Infinity;
      if (to > end) { l[1] = b; l[3] = q; } else if (to === end) l[3] ||= q;
    } else out.push([a, b, p, q]);
  }
  return out;
}

/** The x-intervals of a region task: the plot's range [x0, x1] cut at the given places, numbered from 0. Cuts on the edge of the plot add no interval. */
export function regions(x: [number, number], cuts: number[]): [number, number][] {
  const e = [x[0], ...[...cuts].sort((a, b) => a - b).filter((c) => c > x[0] + EPS && c < x[1] - EPS), x[1]];
  return e.slice(1).map((b, i) => [e[i], b]);
}

const checks: { [K in Exclude<QKind, "input">]: (v: any, x: any) => KindVerdict } = {
  mc: (v: ChoiceVariant, x: number) => (x === 0 ? right : wrong(v.t?.[x], v.m?.[x])),
  tap(v: TapVariant, x: string[]) {
    const off = x.find((n) => !v.ok.includes(n));
    if (off) return wrong(v.t?.[off], v.m?.[off]);
    return sameSet(x, v.ok) ? right : wrong("", L("Yang ini benar. Masih ada bagian lain.", "These are right. There is another part."));
  },
  flaw: (v: FlawVariant, x: number) => (x === v.ok ? right : wrong(v.t)),
  order(v: OrderVariant, x: number[]) {
    const all = [...v.items, ...(v.extra ?? [])], got = x.map((i) => all[i]);
    if (got.length === v.items.length && got.every((t, i) => t === v.items[i])) return right;
    const kept = got.filter((t) => v.items.includes(t)); // is it only about what belongs?
    const rise = kept.every((t, i) => !i || v.items.indexOf(kept[i - 1]) <= v.items.indexOf(t));
    if (rise && kept.length < got.length && kept.length === v.items.length) return wrong("", L("Urutannya sudah benar. Ada yang tidak diperlukan.", "The order is right. Something in it isn’t needed."));
    if (rise && kept.length === got.length) return wrong("", L("Urutannya sudah benar. Ada yang masih kurang.", "The order is right. Something is missing."));
    return wrong();
  },
  match: (v: MatchVariant, x: (number | null)[]) => (v.l.every((_, i) => x[i] != null && v.r[x[i]!] === v.r[i]) ? right : wrong()),
  signs: (v: SignsVariant, x: { s: string; z: string }[]) => (v.rows.every((r, i) => r.s === x[i]?.s && r.z === x[i]?.z) ? right : wrong()),
  numline(v: LineVariant, x: Interval[]) {
    const a = joined(x), b = joined(v.ok as Interval[]);
    if (a.length !== b.length || a.some((p, i) => p[0] !== b[i][0] || p[1] !== b[i][1])) return wrong();
    return a.every((p, i) => p[2] === b[i][2] && p[3] === b[i][3]) ? right : wrong("", L("Letak ujungnya sudah benar. Apakah ujungnya termasuk?", "The ends are in the right places. Are they included?"));
  },
  graph({ task: t }: GraphVariant, x: any) {
    switch (t.t) {
      case "point": return Math.abs(x[0] - t.x) <= t.tol + EPS && Math.abs(x[1] - t.y) <= t.tol + EPS ? right : wrong();
      case "slope": return Math.abs(x - t.ok) <= t.tol + EPS ? right : wrong();
      case "region": return sameSet(x, t.ok) ? right : wrong();
      case "x": {
        const hit = (a: number) => t.ok.find((b) => Math.abs(a - b) <= t.tol + EPS), found = new Set((x as number[]).map(hit));
        if (found.has(undefined)) return wrong();
        return found.size === t.ok.length ? right : wrong("", L("Yang ini benar. Masih ada titik lain.", "These are right. There is another point."));
      }
    }
  },
};
/** value: what KindView.value() gave. */
export function checkKind(kind: QKind, v: Variant, value: unknown): KindVerdict {
  if (kind === "input") throw new Error("typed answers are checked in math.ts");
  return value == null ? wrong() : checks[kind](v, value);
}
