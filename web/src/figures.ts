// Figures are drawn as markup. In answers sent by others, only those that are in our own content may be: anything else could run in the reader's page.
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const SVG_START = /^[\s\uFEFF\p{Cc}]*<svg/iu;
const strings = (x: unknown, f: (s: string) => void, seen = new WeakSet<object>()): void => {
  if (typeof x === "string") f(x);
  else if (x && typeof x === "object" && !seen.has(x)) {
    seen.add(x);
    for (const y of Object.values(x)) strings(y, f, seen);
  }
};
/** All figures of the built questions. */
export function figuresIn(x: unknown): Set<string> {
  const out = new Set<string>();
  strings(x, (s) => { if (s.startsWith("<svg")) out.add(s); });
  return out;
}
/** A copy without any figure that is not in `own`. */
export function trusted<T>(item: T, own: ReadonlySet<string>, instead: string): T {
  const seen = new WeakSet<object>();
  const walk = (x: any): any => {
    if (typeof x === "string") return SVG_START.test(x) && !own.has(x) ? instead : x;
    if (!x || typeof x !== "object") return x;
    if (seen.has(x)) return undefined;
    seen.add(x);
    if (Array.isArray(x)) return x.map(walk);
    const out: Record<string, unknown> = {};
    for (const [k, y] of Object.entries(x)) {
      if (FORBIDDEN_KEYS.has(k)) continue;
      if (k === "f") {
        if (typeof y === "string" && own.has(y)) out.f = y;
        continue;
      }
      out[k] = walk(y);
    }
    return out;
  };
  return walk(item);
}
