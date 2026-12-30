// What an animation is made of: a list of lines in LaTeX, cut into tokens. A token that keeps its id from one line to the next is the same object, and slides.
// `from` names the numbers a new one is made of: they morph into it.
export type Role = "plain" | "a" | "b";
export interface Tok {
  id: string; tex: string; kind: "num" | "op" | "rel" | "open" | "close" | "frac"; role: Role; from: string[];
  num?: Tok[]; den?: Tok[];
  /** Leaves this token of the line before as a copy, and is carried to its place. */
  copy?: string;
  /** Goes over (-1) or under (1) the line instead of along it. */
  lift?: number;
}
/** A highlight behind the tokens from `first` to `last`. It keeps its id while it stands for the same amount. */
export interface Mark { id: string; first: string; last: string; from: string[] }
export interface Step { say: string; marks: Mark[]; toks: Tok[] }
export interface Strategy { steps: Step[] }

export const num = (id: string, tex: string | number, role: Role = "plain", ...from: string[]): Tok => ({ id, tex: String(tex), kind: "num", role, from });
export const frac = (id: string, num: Tok[], den: Tok[], ...from: string[]): Tok => ({ id, tex: "", kind: "frac", role: "plain", from, num, den });
export const leaves = (toks: Tok[]): Tok[] => toks.flatMap(t => t.kind === "frac" ? [t, ...leaves(t.num!), ...leaves(t.den!)] : [t]);
export const op = (id: string, tex: string): Tok => ({ id, tex, kind: "op", role: "plain", from: [] });
export const rel = (id: string, tex = "="): Tok => ({ id, tex, kind: "rel", role: "plain", from: [] });
export const open = (id: string, lift?: number): Tok => ({ id, tex: "(", kind: "open", role: "plain", from: [], lift });
export const close = (id: string, lift?: number): Tok => ({ id, tex: ")", kind: "close", role: "plain", from: [], lift });
/** The same token, going over (-1) or under (1) the line. */
export const hop = (t: Tok, lift = -1): Tok => ({ ...t, lift });
export const copy = (of: string, t: Tok): Tok => ({ ...t, copy: of, lift: -1 });
export const mark = (id: string, first: string, last = first, ...from: string[]): Mark => ({ id, first, last, from });
export const step = (say: string, marks: Mark[], ...toks: Tok[]): Step => ({ say, marks, toks });
/** An exponent. It is a token of its own, so that it can move by itself. */
export const pow = (id: string, e: string | number, role: Role = "plain", ...from: string[]) => num(id, `{}^{${e}}`, role, ...from);
const tokTex = (t: Tok): string => t.kind === "frac" ? `\\frac{${t.num!.map(tokTex).join(" ")}}{${t.den!.map(tokTex).join(" ")}}` : t.tex;
/** The line as one piece of LaTeX. */
export const line = (s: Step) => s.toks.map(tokTex).join(" ").replaceAll("{}^", "^");
