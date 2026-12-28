// Texts changed on the admin page, put into the built content. Pure: also used by the server and the tests.
// `was` is the template from content/*.py ("Turunkan $#a#x$."), `now` the new one. The app only has the finished versions ("Turunkan $3x$."),
// so the values are read out of the finished text and put into the new template.
export interface Edit { at: string; was: string; now: string }
const HOLE = /#[^#]+#/g;
export const holes = (s: string): string[] => [...new Set(s.match(HOLE) ?? [])];
const quote = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const made = new Map<string, { re: RegExp; names: string[] }>();
/** Matches every finished version of a template. A value never contains a $, so it cannot run on into the next formula. */
function pattern(was: string) {
  let p = made.get(was);
  if (!p) {
    const names: string[] = [];
    const re = was.split(/(#[^#]+#)/).map((s, i) => {
      if (i % 2 === 0) return quote(s);
      const k = names.indexOf(s);
      if (k >= 0) return `\\${k + 1}(?!\\d)`;
      names.push(s);
      return "([^$]*?)";
    }).join("");
    made.set(was, p = { re: new RegExp(`^${re}$`, "s"), names });
  }
  return p;
}
/** The values in a finished text, by their place in the template; null if the text is not made from it. */
export function values(was: string, text: string): Map<string, string> | null {
  const { re, names } = pattern(was), m = re.exec(text);
  return m && new Map(names.map((n, i) => [n, m[i + 1]]));
}
export const put = (now: string, v: Map<string, string>) => now.replace(HOLE, (h) => v.get(h) ?? h);
export const reword = (text: string, edits: readonly Edit[]) => {
  for (const e of edits) { const v = values(e.was, text); if (v) return put(e.now, v); }
  return text;
};

/** Every text of a lesson or question that the editor can change. Answers, figures and calculated lines are not among them. */
export function eachText(x: any, f: (s: string) => string) {
  const one = (o: any, k: string) => { if (typeof o?.[k] === "string" && !o[k].startsWith("<svg")) o[k] = f(o[k]); };
  const all = (xs: any) => { if (Array.isArray(xs)) xs.forEach((_: unknown, i: number) => one(xs, String(i))); };
  if (!x.v) { for (const k of ["idea", "rule", "trap"]) one(x, k); return x; }
  for (const v of x.v) {
    one(v, "p"); one(v, "msg");
    for (const s of v.st ?? []) for (const k of ["d", "q", "w", "x"]) one(s, k);
    for (const b of v.bad ?? []) one(b, "2");
    if (Array.isArray(v.m)) all(v.m); else for (const k of Object.keys(v.m ?? {})) one(v.m, k);
    if (x.kind === "mc") all(v.o);
    if (x.kind === "order") { all(v.items); all(v.extra); }
    if (x.kind === "match") { all(v.l); all(v.r); }
  }
  return x;
}
/** Changes a lesson (at: its skill), or the questions of one file, in place. */
export function apply<T>(x: T, edits: readonly Edit[], at?: string): T {
  if (!edits.length) return x;
  for (const y of (Array.isArray(x) ? x : [x]) as any[]) {
    const own = at ?? y.id, mine = edits.filter((e) => e.at === own);
    if (mine.length) eachText(y, (s) => reword(s, mine));
  }
  return x;
}

/** Whether another template of the same question gives one of its finished texts too. Such a text can't be changed in the app: the wrong one might change. */
export function tied(q: any, was: string, all: readonly string[]) {
  let hit = false, clash = false;
  eachText(q, (s) => {
    if (values(was, s)) { hit = true; clash ||= was !== s && all.some((w) => w !== was && values(w, s)); }
    return s;
  });
  return !hit || clash;
}

export const MAX_TEXT = 4000;
export type Fault = "empty" | "long" | "markup" | "dollar" | "hole";
/** What is wrong with a new text, apart from its formulas (those need KaTeX). */
export function fault(was: string, now: string): Fault | null {
  if (!now.trim()) return "empty";
  if (now.length > MAX_TEXT) return "long";
  if (/<[a-z!/]/i.test(now)) return "markup"; // texts that start with <svg are drawn as pictures
  if (now.split("$").length % 2 === 0) return "dollar";
  const old = holes(was);
  if (now.replace(HOLE, "").includes("#") || holes(now).some((h) => !old.includes(h))) return "hole";
  return null;
}
