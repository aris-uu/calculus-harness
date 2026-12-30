// KaTeX sets every line once, out of sight. The glyphs are then drawn as outlines at the places it gave them, so they can slide and morph.
// The picture at any moment is a function of the time alone: playing, scrubbing, slow motion and going back all show the same thing.
import katex from "katex";
import { GLYPHS } from "./glyphs.ts";
import { match, morph, type Glyph } from "./morph.ts";
import { leaves, type Mark, type Role, type Strategy, type Tok } from "./tokens.ts";

interface Placed { x: number; y: number; w: number; s: number; top: number; bottom: number; glyphs: Glyph[]; bar?: number } // in em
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
function wrapped(toks: Tok[]) {
  let n = 0;
  const wrap = (t: Tok, nested: boolean): string => {
    const cls = `t${n++}`;
    if (t.kind === "frac") {
      const row = (ts: Tok[]) => ts.map(c => wrap(c, true)).join("");
      return `\\htmlClass{f-tok ${cls}}{\\${nested ? "frac" : "dfrac"}{${row(t.num!)}}{${row(t.den!)}}}`;
    }
    const c = `\\htmlClass{${cls}}{${t.tex}}`;
    return t.kind === "num" ? c : `\\math${{ op: "bin", rel: "rel", open: "open", close: "close" }[t.kind]}{${c}}`;
  };
  return toks.map(t => wrap(t, false)).join("");
}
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
  constructor(private stage: HTMLElement, readonly s: Strategy, private motion: number, pause: number, private bounce: number) { this.pace(motion, pause, bounce); if (stage.clientWidth) this.measure(); }
  pace(motion: number, pause: number, bounce: number) {
    let t = 0; this.motion = motion; this.bounce = bounce; this.shown = -1; this.start = []; this.rest = [];
    this.s.steps.forEach((st, i) => { this.start.push(t); t += i ? plan(leaves(st.toks), bounce).end * motion / NATURAL : 0; this.rest.push(t); t += pause; });
    this.total = this.rest.at(-1)!;
  }
  at(ms: number) { let i = this.start.length - 1; while (i > 0 && ms < this.start[i]) i--; return i; }

  measure() {
    const width = this.stage.clientWidth, probe = document.createElement("div"), ctx = document.createElement("canvas").getContext("2d")!, range = document.createRange();
    probe.className = "probe"; this.stage.replaceChildren(probe);
    // how far a font reaches under the baseline: letters come from another one than numbers
    const drops = new Map<string, number>(), dropOf = (font: string) => { let d = drops.get(font); if (d === undefined) { ctx.font = `100px ${font}`; drops.set(font, d = ctx.measureText("0").fontBoundingBoxDescent / 100); } return d; };
    const widths: number[] = [];
    let minTop = Infinity, maxBottom = -Infinity;
    this.lines = this.s.steps.map(st => {
      // the zero in front gives the baseline
      probe.innerHTML = katex.renderToString(`\\htmlClass{zero}{0}\\mathopen{}` + wrapped(st.toks), { output: "html", trust: true, strict: false });
      const chars = (sel: string) => {
        const out: { ch: string; r: DOMRect; s: number; drop: number }[] = [], walk = document.createTreeWalker(probe.querySelector(sel)!, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) for (let i = 0; i < n.textContent!.length; i++) if (GLYPHS[n.textContent![i]]) {
          range.setStart(n, i); range.setEnd(n, i + 1); const css = getComputedStyle(n.parentElement!); out.push({ ch: n.textContent![i], r: range.getBoundingClientRect(), s: parseFloat(css.fontSize) / 100, drop: dropOf(css.fontFamily.split(",")[0]) });
        }
        return out;
      };
      const zero = chars(".zero")[0], x0 = zero.r.right, foot = zero.r.bottom - zero.drop * 100;
      const line = new Map<string, Placed>(); let end = 0;
      leaves(st.toks).forEach((t, n) => {
        const sel = `.t${n}`;
        let p: Placed;
        if (t.kind === "frac") {
          const el = probe.querySelector(sel)!, cs = chars(sel);
          const fr = [...el.querySelectorAll(".frac-line")].find(e => e.closest(".f-tok") === el)!.getBoundingClientRect();
          const top = Math.min(fr.top, ...cs.map(c => c.r.top)), bottom = Math.max(fr.bottom, ...cs.map(c => c.r.bottom));
          p = { x: (fr.left - x0) / 100, y: (fr.top + fr.height / 2 - foot) / 100, w: fr.width / 100, s: 1,
            top: (top - foot) / 100, bottom: (bottom - foot) / 100, glyphs: [], bar: Math.max(.045, fr.height / 100) };
        } else {
          const cs = chars(sel), x = cs[0].r.left;
          const baseline = (c: typeof cs[number]) => c.r.bottom - c.drop * c.s * 100, y = baseline(cs[0]);
          p = { x: (x - x0) / 100, y: (y - foot) / 100, w: (cs.at(-1)!.r.right - x) / 100, s: cs[0].s,
            top: (Math.min(...cs.map(c => c.r.top)) - foot) / 100, bottom: (Math.max(...cs.map(c => c.r.bottom)) - foot) / 100,
            glyphs: cs.map(c => ({ ch: c.ch, s: c.s, x: (c.r.left - x) / 100, y: (baseline(c) - y) / 100 })) };
        }
        line.set(t.id, p); end = Math.max(end, p.x + p.w);
        minTop = Math.min(minTop, p.top); maxBottom = Math.max(maxBottom, p.bottom);
      });
      widths.push(end); return line;
    });
    const padY = this.s.steps.some(st => jumps(leaves(st.toks))) ? 44 : 28;
    this.size = Math.min(48, (width - 40) / Math.max(...widths), (this.stage.clientHeight - padY) / Math.max(1.5, maxBottom - minTop));
    this.left = widths.map(w => (width - w * this.size) / 2);
    this.base = this.stage.clientHeight / 2 - (minTop + maxBottom) / 2 * this.size;
    this.stage.replaceChildren(this.marks, this.ink); this.shown = -1;
  }

  private build(i: number) {
    this.marks.replaceChildren(); this.ink.replaceChildren(); this.paints = []; this.shown = i;
    const st = this.s.steps[i], before = this.s.steps[i - 1], S = this.size, base = this.base, B = this.bounce, toks = leaves(st.toks), prev = leaves(before?.toks ?? []), T = plan(toks, B), off = jumps(toks) ? CROUCH : 0; // the line moves when the jumper has left it
    const now = (id: string) => this.lines[i].get(id)!, was = (id: string) => this.lines[i - 1]?.get(id);
    const X = (id: string) => this.left[i] + now(id).x * S, X0 = (id: string) => this.left[i - 1] + was(id)!.x * S;
    const slide = spring(off, "spatial", B), turn = spring(off, "slowSpatial", Math.min(.35, B)), go = spring(0, "fastEffects"), come = spring(T.come, "effects"), tint = spring(0, "effects");

    const still = (t: Tok, p: Placed, from: number, to: number, path: Curve, op: Curve, lift = 0, pushed = false, source = p) => {
      const vertical = Math.abs(p.y - source.y) > .35 && Math.abs(to - from) < .4 * S;
      const g = node("g"); g.style.fill = COLOR[t.role];
      for (const c of p.glyphs) { const e = node("path"); e.setAttribute("d", GLYPHS[c.ch]); e.setAttribute("transform", `translate(${c.x} ${c.y}) scale(${c.s / 1000})`); g.append(e); }
      this.ink.append(g);
      this.paints.push(ms => {
        const j = lift ? jump(ms, lift, B) : pushed && ms < LAND ? { ...jump(ms, 1, B), q: slide(ms), y: 0 } : { q: path(ms), y: 0, sx: 1, sy: 1 }, half = p.w / 2;
        if (pushed) { j.sy = Math.min(1, j.sy); j.sx = Math.max(1, j.sx); } // what the copy jumps off gives way under it, and no more
        const sc = mix(source.s / p.s, 1, j.q), dx = vertical ? lift * .48 * S * Math.sin(Math.PI * j.q) : 0;
        const x = mix(from + source.w * S / 2, to + half * S, j.q) + dx;
        const y = base + (mix(source.y, p.y, j.q) + (vertical ? .35 : 1) * j.y) * S;
        g.setAttribute("transform", `translate(${x} ${y}) scale(${S * sc * j.sx} ${S * sc * j.sy}) translate(${-half} 0)`); g.style.opacity = String(op(ms));
      });
    };
    const change = (a: Tok[], b: Tok[], lift = 0) => { // the numbers a, on their way to being the numbers b
      const flat = (ts: Tok[], line: (id: string) => Placed, x: (id: string) => number) => ts.flatMap(t => line(t.id).glyphs.map(g => ({ t, g: { ...g, x: g.x + x(t.id) / S, y: g.y + line(t.id).y } })));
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
    const box = (m: Mark, line: Map<string, Placed>, left: number) => {
      const ids = [...line.keys()], ps = ids.slice(ids.indexOf(m.first), ids.indexOf(m.last) + 1).map(id => line.get(id)!);
      const x = Math.min(...ps.map(p => p.x)), right = Math.max(...ps.map(p => p.x + p.w));
      const top = Math.min(...ps.map(p => p.top)), bottom = Math.max(...ps.map(p => p.bottom));
      const h = S * Math.max(1.2, bottom - top + .24);
      return { x: left + (x - .16) * S, y: base + (top + bottom) * S / 2 - h / 2, w: (right - x + .32) * S, h };
    };
    for (const m of st.marks) {
      const to = box(m, this.lines[i], this.left[i]), olds = before?.marks.filter(o => o.id === m.id || m.from.includes(o.id)) ?? [];
      for (const from of olds.length ? olds.map(o => box(o, this.lines[i - 1], this.left[i - 1])) : [to]) {
        const e = document.createElement("i"); this.marks.append(e);
        this.paints.push(ms => {
          const p = slide(ms), w = mix(from.w, to.w, p), h = mix(from.h, to.h, p);
          e.style.width = `${w}px`; e.style.height = `${h}px`;
          e.style.borderRadius = `${Math.min(.7 * S, Math.min(w, h) * .45)}px`;
          e.style.transform = `translate(${mix(from.x, to.x, p)}px, ${mix(from.y, to.y, p)}px)`;
        });
      }
    }

    const bar = (a: Placed, x0: number, b: Placed, x: number, opacity: Curve) => {
      const e = node("rect"); e.style.fill = COLOR.plain; this.ink.append(e);
      this.paints.push(ms => {
        const q = slide(ms), h = mix(a.bar!, b.bar!, q) * S;
        e.setAttribute("x", String(mix(x0, x, q))); e.setAttribute("y", String(base + mix(a.y, b.y, q) * S - h / 2));
        e.setAttribute("width", String(Math.max(0, mix(a.w, b.w, q) * S))); e.setAttribute("height", String(h));
        e.setAttribute("rx", String(h / 2)); e.setAttribute("ry", String(h / 2)); e.style.opacity = String(opacity(ms));
      });
    };
    const old = new Map(prev.map(t => [t.id, t])), used = new Set<string>(), made = new Map<string, Tok[]>();
    for (const t of toks) {
      const id = t.id, p = now(id), x = X(id);
      if (t.kind === "frac") {
        const sources = old.has(id) ? [id] : t.from.filter(f => was(f)?.bar);
        for (const f of sources) { used.add(f); bar(was(f)!, X0(f), p, x, one); }
        if (!sources.length) bar(p, x, p, x, before ? come : one);
      } else if (old.has(id) || t.copy) {
        const f = old.has(id) ? id : t.copy!;
        used.add(f); still(t, p, X0(f), x, slide, one, t.lift, toks.some(c => c.copy === id), was(f));
      } else {
        const sources = t.from.filter(f => old.has(f) && !was(f)?.bar);
        if (!sources.length) still(t, p, x, x, one, before ? come : one);
        else {
          sources.forEach(f => used.add(f));
          const key = sources.join();
          made.set(key, [...made.get(key) ?? [], { ...t, from: sources }]);
        }
      }
    }
    for (const ts of made.values()) change(ts[0].from.map(id => old.get(id)!), ts, ts[0].lift);
    for (const t of prev) if (!used.has(t.id)) {
      const p = was(t.id)!, x = X0(t.id);
      if (p.bar) bar(p, x, p, x, ms => 1 - go(ms));
      else still(t, p, x, x, one, ms => 1 - go(ms));
    }
  }

  draw(ms: number) {
    if (!this.lines.length) return; // The host was hidden while fonts loaded. ResizeObserver will measure it on return.
    const i = this.at(ms); if (i !== this.shown) this.build(i);
    const t = i ? (ms - this.start[i]) * NATURAL / this.motion : 1e6; for (const p of this.paints) p(t);
  }
}
