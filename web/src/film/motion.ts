// KaTeX sets every line once, out of sight. The glyphs are then drawn as outlines at the places it gave them, so they can slide and morph.
// The picture at any moment is a function of the time alone: playing, scrubbing, slow motion and going back all show the same thing.
import katex from "katex";
import { GLYPHS } from "./glyphs.ts";
import { match, morph, type Glyph } from "./morph.ts";
import type { Mark, Role, Strategy, Tok } from "./tokens.ts";

interface Placed { x: number; w: number; glyphs: Glyph[] } // in em
type Curve = (ms: number) => number;
type Paint = (ms: number) => void;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
/** Stiffness of the M3 expressive springs. Spatial ones move things, and the bounce setting gives their damping (Material's own is 20%). Effects ones fade, and never bounce. */
const STIFF = { spatial: 380, slowSpatial: 200, effects: 1600, fastEffects: 3800 };
const spring = (start: number, name: keyof typeof STIFF, bounce = 0): Curve => {
  const z = 1 - bounce, w = Math.sqrt(STIFF[name]), d = w * Math.sqrt(1 - z * z);
  return ms => {
    const t = (ms - start) / 1000; if (t <= 0) return 0;
    return 1 - Math.exp(-z * w * t) * (d ? Math.cos(d * t) + z * w / d * Math.sin(d * t) : 1 + w * t);
  };
};
const one: Curve = () => 1;

/** The springs as Material sets them look finished after about this many ms. Another duration stretches time and keeps their shape. */
const NATURAL = 300;
// One transition, in ms at the natural pace. The line reacts at once; signs come in while it is still settling.
const CROUCH = 120, LAND = 480;
const jumps = (toks: Tok[]) => toks.some(t => t.lift);
const plan = (toks: Tok[], bounce: number) => {
  const j = jumps(toks), settled = (j ? CROUCH : 0) + 5300 / ((1 - bounce) * Math.sqrt(STIFF.slowSpatial)); // within 0.5%
  return { come: j ? LAND - 60 : toks.some(t => t.from.length) ? 130 : 80, end: Math.max(settled, j ? LAND + 420 : 450) };
};
/** A jump: pushed down, off over the line, and a wobble on landing. q is the way across, y the height in em, sx and sy the squash. */
function jump(ms: number, lift: number, bounce: number) {
  const give = Math.min(1.5, bounce / .35), q = clamp((ms - CROUCH) / (LAND - CROUCH)), t = (ms - LAND) / 1000;
  const press = give * (ms < CROUCH ? Math.sin(clamp(ms / CROUCH) * Math.PI / 2) : (1 - clamp((ms - CROUCH) / 80)) ** 2);
  const sy = 1 - .28 * press + .1 * give * Math.sin(Math.PI * q) - (t > 0 ? .4 * give * Math.exp(-9 * t) * Math.sin(24 * t) : 0);
  return { q, y: lift * (1.15 * (1 - Math.abs(2 * q - 1) ** 2.3) - .06 * press), sx: 1 + (1 - sy) * .6, sy };
}
// a sign keeps its spacing when it is wrapped in its class again
const wrap = (t: Tok, cls: string) => { const c = `\\htmlClass{${cls}}{${t.tex}}`; return t.kind === "num" ? c : `\\math${{ op: "bin", rel: "rel", open: "open", close: "close" }[t.kind]}{${c}}`; };
const COLOR: Record<Role, string> = { plain: "var(--md-sys-color-on-surface)", a: "var(--md-sys-color-primary)", b: "var(--second)" };
const color = (a: Role, b: Role, p: number) => a === b || p >= 1 ? COLOR[b] : `color-mix(in oklab, ${COLOR[b]} ${(clamp(p) * 100).toFixed(1)}%, ${COLOR[a]})`;
const node = <K extends keyof SVGElementTagNameMap>(k: K) => document.createElementNS("http://www.w3.org/2000/svg", k);

export class Film {
  /** When each step begins to change, and when it is at rest. */
  start: number[] = []; rest: number[] = []; total = 0;
  private lines: Map<string, Placed>[] = []; private paints: Paint[] = []; private shown = -1;
  private size = 48; private left: number[] = []; private base = 0;
  private marks = document.createElement("div"); private ink = node("svg");
  /** `motion`: how long a change takes until it looks finished. `pause`: how long a line then stays. Both in ms. */
  constructor(private stage: HTMLElement, readonly s: Strategy, private motion: number, pause: number, private bounce: number) { this.pace(motion, pause, bounce); this.measure(); }
  pace(motion: number, pause: number, bounce: number) {
    let t = 0; this.motion = motion; this.bounce = bounce; this.shown = -1; this.start = []; this.rest = [];
    this.s.steps.forEach((st, i) => { this.start.push(t); t += i ? plan(st.toks, bounce).end * motion / NATURAL : 0; this.rest.push(t); t += pause; });
    this.total = this.rest.at(-1)!;
  }
  at(ms: number) { let i = this.start.length - 1; while (i > 0 && ms < this.start[i]) i--; return i; }

  measure() {
    const width = this.stage.clientWidth, probe = document.createElement("div"), ctx = document.createElement("canvas").getContext("2d")!, range = document.createRange();
    probe.className = "probe"; this.stage.replaceChildren(probe);
    // how far a font reaches under the baseline: letters come from another one than numbers
    const drops = new Map<string, number>(), dropOf = (font: string) => { let d = drops.get(font); if (d === undefined) { ctx.font = `100px ${font}`; drops.set(font, d = ctx.measureText("0").fontBoundingBoxDescent / 100); } return d; };
    const widths: number[] = [];
    this.lines = this.s.steps.map(st => {
      // the zero in front gives the baseline
      probe.innerHTML = katex.renderToString(`\\htmlClass{zero}{0}\\mathopen{}` + st.toks.map((t, n) => wrap(t, `t${n}`)).join(""), { output: "html", trust: true, strict: false });
      const chars = (sel: string) => {
        const out: { ch: string; r: DOMRect; s: number; drop: number }[] = [], walk = document.createTreeWalker(probe.querySelector(sel)!, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) for (let i = 0; i < n.textContent!.length; i++) if (GLYPHS[n.textContent![i]]) {
          range.setStart(n, i); range.setEnd(n, i + 1); const css = getComputedStyle(n.parentElement!); out.push({ ch: n.textContent![i], r: range.getBoundingClientRect(), s: parseFloat(css.fontSize) / 100, drop: dropOf(css.fontFamily.split(",")[0]) });
        }
        return out;
      };
      const zero = chars(".zero")[0], x0 = zero.r.right, foot = zero.r.bottom - zero.drop * 100;
      const line = new Map<string, Placed>(); let end = 0;
      st.toks.forEach((t, n) => {
        const cs = chars(`.t${n}`), x = cs[0].r.left; end = cs.at(-1)!.r.right;
        line.set(t.id, { x: (x - x0) / 100, w: (end - x) / 100, glyphs: cs.map(c => ({ ch: c.ch, s: c.s, x: (c.r.left - x) / 100, y: (c.r.bottom - c.drop * c.s * 100 - foot) / 100 })) });
      });
      widths.push((end - x0) / 100); return line;
    });
    // one size for the whole strategy, so that no number changes size between steps
    this.size = Math.min(48, (width - 40) / Math.max(...widths));
    this.left = widths.map(w => (width - w * this.size) / 2); this.base = this.stage.clientHeight / 2 + this.size * .25;
    this.stage.replaceChildren(this.marks, this.ink); this.shown = -1;
  }

  private build(i: number) {
    this.marks.replaceChildren(); this.ink.replaceChildren(); this.paints = []; this.shown = i;
    const st = this.s.steps[i], before = this.s.steps[i - 1], S = this.size, base = this.base, B = this.bounce, T = plan(st.toks, B), off = jumps(st.toks) ? CROUCH : 0; // the line moves when the jumper has left it
    const now = (id: string) => this.lines[i].get(id)!, was = (id: string) => this.lines[i - 1]?.get(id);
    const X = (id: string) => this.left[i] + now(id).x * S, X0 = (id: string) => this.left[i - 1] + was(id)!.x * S;
    const slide = spring(off, "spatial", B), turn = spring(off, "slowSpatial", Math.min(.35, B)), go = spring(0, "fastEffects"), come = spring(T.come, "effects"), tint = spring(0, "effects");

    const still = (t: Tok, p: Placed, from: number, to: number, path: Curve, op: Curve, lift = 0, pushed = false) => {
      const g = node("g"); g.style.fill = COLOR[t.role];
      for (const c of p.glyphs) { const e = node("path"); e.setAttribute("d", GLYPHS[c.ch]); e.setAttribute("transform", `translate(${c.x} ${c.y}) scale(${c.s / 1000})`); g.append(e); }
      this.ink.append(g);
      this.paints.push(ms => {
        const j = lift ? jump(ms, lift, B) : pushed && ms < LAND ? { ...jump(ms, 1, B), q: slide(ms), y: 0 } : { q: path(ms), y: 0, sx: 1, sy: 1 }, half = p.w / 2;
        if (pushed) { j.sy = Math.min(1, j.sy); j.sx = Math.max(1, j.sx); } // what the copy jumps off gives way under it, and no more
        g.setAttribute("transform", `translate(${mix(from, to, j.q) + half * S} ${base + j.y * S}) scale(${S * j.sx} ${S * j.sy}) translate(${-half} 0)`); g.style.opacity = String(op(ms));
      });
    };
    const change = (a: Tok[], b: Tok[], lift = 0) => { // the numbers a, on their way to being the numbers b
      const flat = (ts: Tok[], line: (id: string) => Placed, x: (id: string) => number) => ts.flatMap(t => line(t.id).glyphs.map(g => ({ t, g: { ...g, x: g.x + x(t.id) / S } })));
      for (const [f, t] of match(flat(a, id => was(id)!, X0), flat(b, now, X))) {
        const e = node("path"), d = morph(f.g, t.g); this.ink.append(e);
        this.paints.push(ms => {
          const j = lift ? jump(ms, lift, B) : { q: turn(ms), y: 0, sx: 1, sy: 1 }, x = mix(f.g.x + .25 * f.g.s, t.g.x + .25 * t.g.s, j.q), y = mix(f.g.y, t.g.y, j.q);
          e.setAttribute("d", d(j.q)); e.setAttribute("transform", `translate(${x * S} ${base + (y + j.y) * S}) scale(${S * j.sx} ${S * j.sy}) translate(${-x} ${-y})`);
          e.style.fill = color(f.t.role, t.t.role, tint(ms));
        });
      }
    };

    // highlights: one that splits starts as several on the same spot, ones that merge end on the same spot
    const box = (m: Mark, line: Map<string, Placed>, left: number) => { const a = line.get(m.first)!, b = line.get(m.last)!, pad = .16 * S; return { x: left + a.x * S - pad, w: (b.x + b.w - a.x) * S + 2 * pad }; };
    const h = 1.5 * S;
    for (const m of st.marks) {
      const to = box(m, this.lines[i], this.left[i]), olds = before?.marks.filter(o => o.id === m.id || m.from.includes(o.id)) ?? [];
      for (const from of olds.length ? olds.map(o => box(o, this.lines[i - 1], this.left[i - 1])) : [to]) {
        const e = document.createElement("i"); e.style.height = `${h}px`; e.style.top = `${base - .25 * S - h / 2}px`; e.style.borderRadius = `${.7 * S}px`; this.marks.append(e);
        this.paints.push(ms => { const p = slide(ms); e.style.width = `${mix(from.w, to.w, p)}px`; e.style.transform = `translateX(${mix(from.x, to.x, p)}px)`; });
      }
    }

    if (!before) { for (const t of st.toks) still(t, now(t.id), X(t.id), X(t.id), one, one); return; }
    const old = new Map(before.toks.map(t => [t.id, t])), ids = new Set(st.toks.map(t => t.id)), used = new Set(st.toks.flatMap(t => t.from));
    for (const t of before.toks) if (!ids.has(t.id) && !used.has(t.id)) still(t, was(t.id)!, X0(t.id), X0(t.id), one, ms => 1 - go(ms));
    const made = new Map<string, Tok[]>(); for (const t of st.toks) if (t.from.length && !old.has(t.id)) made.set(t.from.join(), [...made.get(t.from.join()) ?? [], t]);
    for (const ts of made.values()) change(ts[0].from.map(id => old.get(id)!), ts, ts[0].lift);
    for (const t of st.toks) {
      if (old.has(t.id)) still(t, now(t.id), X0(t.id), X(t.id), slide, one, t.lift, st.toks.some(c => c.copy === t.id));
      else if (t.copy) still(t, now(t.id), X0(t.copy), X(t.id), slide, one, t.lift);
      else if (!t.from.length) still(t, now(t.id), X(t.id), X(t.id), one, come);
    }
  }

  draw(ms: number) {
    const i = this.at(ms); if (i !== this.shown) this.build(i);
    const t = i ? (ms - this.start[i]) * NATURAL / this.motion : 1e6; for (const p of this.paints) p(t);
  }
}
