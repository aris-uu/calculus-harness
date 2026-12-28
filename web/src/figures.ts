// Figures are drawn as markup. In answers sent by others, only those that are in our own content may be: anything else could run in the reader's page.
const strings = (x: unknown, f: (s: string) => void): void => { if (typeof x === "string") f(x); else if (x && typeof x === "object") for (const y of Object.values(x)) strings(y, f); };
/** All figures of the built questions. */
export function figuresIn(x: unknown): Set<string> { const out = new Set<string>(); strings(x, (s) => { if (s.startsWith("<svg")) out.add(s); }); return out; }
/** A copy without any figure that is not in `own`. */
export function trusted<T>(item: T, own: ReadonlySet<string>, instead: string): T {
  const walk = (x: any): any => typeof x === "string" ? (/^\s*<svg/i.test(x) && !own.has(x) ? instead : x) : Array.isArray(x) ? x.map(walk) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, y]) => [k, walk(y)])) : x;
  const out = walk(item);
  if (out?.f !== undefined && !own.has(out.f)) delete out.f; // always drawn as markup, whatever it starts with
  return out;
}
