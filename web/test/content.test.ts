// Every baked question version: the key must be readable and accepted, listed mistakes must be rejected,
// and where the printed question can be re-solved, the key must agree with it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { parse, equal, evaluate, vars, check, type InputVariant, type Ast } from "../src/math.ts";

const dir = new URL("../public/q/", import.meta.url);
const qs = readdirSync(dir).flatMap((f) => JSON.parse(readFileSync(new URL(f, dir), "utf8"))) as { id: string; kind: string; v: any[] }[];
const inputs = qs.filter((q) => q.kind === "input");

test("the key is accepted and listed mistakes are not", () => {
  const bad: string[] = [];
  for (const q of inputs) for (const v of q.v as InputVariant[]) {
    try {
      const typed = q.v[0].form === "decimal" ? v.a.map((a) => String(evaluate(parse(a), {})).replace(".", ",")) : v.a;
      const r = check(v, typed);
      if (r.kind !== "right") bad.push(`${q.id}: ${v.p} key ${v.a} -> ${JSON.stringify(r)}`);
      for (const [w] of v.bad ?? []) { const s = check({ ...v, form: "any" }, [w, ...v.a.slice(1)]); if (s.kind !== "wrong") bad.push(`${q.id}: ${v.p} mistake ${w} -> ${JSON.stringify(s)}`); }
    } catch (e) { bad.push(`${q.id}: ${v.a} ${e}`); }
  }
  assert.equal(bad.length, 0, `${bad.length} problems\n` + bad.slice(0, 40).join("\n"));
});

test("choices are distinct and wrong choices differ in value from the right one", () => {
  const bad: string[] = [];
  const val = (o: string): Ast | null => { const m = o.match(/^\$([^$=<>]+)\$$/); if (!m || /infty|varnothing|pm|cup|cap|,(?!\})/.test(m[1])) return null; try { return parse(m[1]); } catch { return null; } };
  for (const q of qs.filter((q) => q.kind === "mc" && !["a_primefac.1", "a_sci.4"].includes(q.id))) for (const v of q.v) {
    assert.equal(new Set(v.o).size, v.o.length, q.id);
    const r = val(v.o[0]);
    if (r) for (const w of v.o.slice(1)) { const x = val(w); if (x && equal(r, x)) bad.push(`${q.id}: ${v.p} ${v.o[0]} = ${w}`); }
  }
  assert.equal(bad.length, 0, bad.slice(0, 40).join("\n"));
});

test("re-solving the printed question gives the key", (t) => {
  let n = 0; const ids = new Set<string>(), bad: string[] = [];
  for (const q of inputs.filter((q) => !["b_q_csq.2", "f_cx.1", "d_ratio.1", "d_ratio.2"].includes(q.id))) for (const v of q.v as InputVariant[]) {
    const math = [...v.p.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
    let m: RegExpMatchArray | null;
    try {
      if (/^(Hitung|Sederhanakan|Jabarkan|Faktorkan|Jadikan satu|Rasionalkan|Hilangkan|Ubah|Berapa) /.test(v.p) && math.length === 1 && !v.l && !/\\(int|lim)/.test(math[0]) /* shapes.test.ts checks those numerically */ && !math[0].includes("=") && !math[0].includes("ldots") && !math[0].includes("cdots") && !/persen|sisa|koefisien|faktor|jam|derajat|liter|cm|meter|km|kg|gram|sum|matrix|angle/.test(v.p)) {
        const a = parse(math[0]);
        n++; ids.add(q.id);
        if (!equal(a, parse(v.a[0]))) bad.push(`${q.id}: ${v.p} key ${v.a[0]}`);
      } else if (/^Selesaikan \$[^$]+\$(\.| untuk|$)/.test(v.p) && math[0].split("=").length === 2) {
        const [l, r] = math[0].split("=").map(parse);
        const x = [...new Set([...vars(l), ...vars(r)])];
        if (x.length !== 1) continue;
        n++; ids.add(q.id);
        for (const a of v.a) { const e = { [x[0]]: evaluate(parse(a), {}) }; if (Math.abs(evaluate(l, e) - evaluate(r, e)) > 1e-7) bad.push(`${q.id}: ${v.p} x=${a}`); }
      } else if ((m = v.p.match(/^Hitung \$([^$]+)\$ untuk \$x = ([^$]+)\$\.$/))) {
        n++; ids.add(q.id);
        if (Math.abs(evaluate(parse(m[1]), { x: evaluate(parse(m[2]), {}) }) - evaluate(parse(v.a[0]), {})) > 1e-9) bad.push(`${q.id}: ${v.p} key ${v.a[0]}`);
      }
    } catch { /* wording this test cannot re-solve */ }
  }
  t.diagnostic(`${n} versions of ${ids.size} templates re-solved, out of ${inputs.length} typed templates`);
  assert.equal(bad.length, 0, `${bad.length}\n` + bad.slice(0, 40).join("\n"));
  assert.ok(ids.size > 120);
});

// ---- templates the generic test above cannot read: each is solved again here from the printed question, not from the template ----
type Expect = number | string | (number | string)[];
const ev = (s: string, env: Record<string, number> = {}) => evaluate(parse(s), env);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** Real zeros on [lo, hi) found on a fine grid of multiples of `step`. */
const zeros = (f: (x: number) => number, lo: number, hi: number, step: number) => { let n = 0; for (let k = 0; lo + k * step < hi - 1e-9; k++) if (Math.abs(f(lo + k * step)) < 1e-9) n++; return n; };
/** p: prompt; m: its math parts; n: its numbers without sign; s: with sign; f(i, x): right-hand side of math part i at x. */
type Q = { p: string; m: string[]; n: number[]; s: number[]; fig: string; f: (i: number, x?: number, y?: number) => number };
const D = Math.PI / 180, bisect = (f: (x: number) => number, a: number, b: number) => { for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (f(a) * f(c) <= 0) b = c; else a = c; } return (a + b) / 2; };
const slopeLine = (s: number[]) => (s[3] - s[1]) / (s[2] - s[0]);
const labels = (svg: string) => [...svg.matchAll(/<text class="lb"[^>]*>([^<]*)</g)].map((x) => x[1]);
const circles = (svg: string) => [...svg.matchAll(/<circle class="(pt|op)" cx="([\d.]+)" cy="([\d.]+)"/g)].map((c) => ({ full: c[1] === "pt", x: (+c[2] - 12) / 21.6 - 5, y: 5 - (+c[3] - 12) / 21.6 }));
/** Points of the curves of a plot with both axes −5..5 and width w. */
const curve = (svg: string, w = 240) => [...svg.matchAll(/<path class="c\d" d="([^"]*)"/g)].map((c) => [...c[1].matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((q) => [(+q[1] - 12) / (w - 24) * 10 - 5, 5 - (+q[2] - 12) / (w - 24) * 10]));
const yAt = (svg: string, x: number, w = 240, k = 0) => { const c = curve(svg, w)[k]; const q = c.reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a)); return Math.abs(q[0] - x) < 0.1 ? q[1] : NaN; };

const solve: Record<string, (q: Q) => Expect> = {
  "a_divlong.2": ({ n }) => n[0] % n[1],
  "a_equals.1": ({ n }) => n[0] + n[1] - n[2],
  "a_fr_equiv.1": ({ n }) => (n[0] / n[1]) * n[2],
  "a_fr_int.1": ({ n }) => n[0] * n[1],
  "a_fr_line.1": ({ fig }) => { const t = [...fig.matchAll(/M([\d.]+) 24V32/g)].map((x) => +x[1]), x = +fig.match(/<circle[^>]*cx="([\d.]+)"/)![1]; return t.findIndex((v) => Math.abs(v - x) < 0.3) / t.filter((v) => v < 139).length; },
  "a_fr_mean.1": ({ fig }) => (fig.split('class="fl"').length - 1) / (fig.split("<rect").length - 1),
  "a_fr_of.1": ({ n }) => (n[0] * n[1]) / n[2],
  "a_gcf.1": ({ n }) => gcd(n[0], n[1]),
  "a_lcm.1": ({ n }) => { let k = n[0]; while (k % n[1]) k += n[0]; return k; },
  "a_pct.1": ({ n }) => n[0] / 100,
  "a_pct_change.1": ({ n }) => n[0] + (n[0] * n[1]) / 100,
  "a_pct_change.2": ({ n }) => (n[1] / n[0] - 1) * 100,
  "a_pct_of.1": ({ n }) => (n[0] / 100) * n[1],
  "a_pct_rev.1": ({ n }) => n[1] / (1 - n[0] / 100),
  "a_place.1": ({ n }) => { const s = String(n[0]), i = s.indexOf(String(n[1])); assert.equal(i, s.lastIndexOf(String(n[1])), "digit appears twice"); return n[1] * 10 ** (s.length - 1 - i); },
  "a_proportion.1": ({ n }) => (n[0] * n[1]) / n[2],
  "a_rate.1": ({ n }) => (n[0] / n[1]) * n[2],
  "a_ratio.1": ({ n }) => (n[0] * n[1]) / (n[1] + n[2]),
  "a_round.1": ({ n }) => Math.round(n[0] / 100) * 100,
  "a_sci.1": ({ n }) => n[0] * 10 ** n[2],
  "a_sci.2": ({ n }) => Math.round(Math.log10(n[0] / n[1])),
  "a_units.1": ({ n }) => n[0] / 60,
  "a_units.2": ({ n }) => (n[0] * 1000) / 3600,
  "a_units.3": ({ n }) => n[0] * 1000,
  "a_units.4": ({ n }) => n[0] / 100,
  "a_units.5": ({ n }) => n[0] * 1000,
  "a_units.6": ({ n }) => n[0] / 1000,
  "a_units2.1": ({ n }) => n[0] * 100 * 100,
  "a_units2.2": ({ n }) => n[0] * 1000,
  "b_exp_fr_ops.1": ({ m }) => Math.log2(ev(m[0], { x: 2 })),
  "b_exp_fr_ops.2": ({ m }) => Math.log2(ev(m[0], { x: 2 })),
  "b_exp_fr_ops.3": ({ m }) => ev(m[0]),
  "b_exp_zero.2": ({ m }) => ev(m[0], { x: 3.7 }),
  "b_fac_common.1": ({ m }) => m[0], "b_fac_common.2": ({ m }) => m[0],
  "b_formula.2": ({ m, n }) => { assert.match(m[2], /x \+ \d+y =/); return `(${n[2]} - ${n[0]}x)/${n[1]}`; },
  "b_formula2.1": ({ n }) => `${n[2]}x/(${n[0]}y + ${n[1]})`,
  "b_formula2.2": ({ n }) => `y/(${n[0]} - x)`,
  "b_param.1": ({ n }) => n[1] - n[0] * n[2],
  "b_param.2": ({ n }) => n[0],
  "b_pdiv.1": ({ m }) => `(${m[0]})/(${m[1]})`,
  "b_poly.1": ({ n }) => n[3], "b_poly.2": ({ n }) => -n[2],
  "b_q_csq.1": ({ m }) => { const [l, r] = m[0].split("="); return ev(l, { x: 1.7 }) - ev(r.replace("+ \\ldots", ""), { x: 1.7 }); },
  "b_q_disc.2": ({ n }) => 2 * Math.sqrt(n[1]),
  "b_q_sub.1": ({ m }) => { const g = (u: number) => ev(m[0].split("=")[0], { x: Math.sqrt(u) }); let k = 0; for (let u = 1; u <= 30; u++) if (Math.abs(g(u)) < 1e-6) k += 2; return k; },
  "b_q_sub.2": ({ n }) => { const b = n[1], c = n[2]; return Math.sqrt((b + Math.sqrt(b * b - 4 * c)) / 2); },
  "b_q_words.1": ({ n }) => (-n[0] + Math.sqrt(n[0] ** 2 + 4 * n[1])) / 2,
  "b_rad_simp.1": ({ m }) => ev(m[0]),
  "b_rat_undef.1": ({ n }) => n[1],
  "b_remainder.1": ({ m, n }) => ev(m[0], { x: -n[3] }),
  "b_sys.1": ({ m, n }) => { const x = (n[3] + n[1]) / (n[0] + n[2]); return [x, ev(m[0].split("=")[1], { x })]; },
  "b_sys.2": ({ s }) => { const [a, b, e, c, d, g] = s, k = a * d - b * c; return [(e * d - b * g) / k, (a * g - e * c) / k]; },
  "b_sys3.1": ({ s }) => { const x = s[0] - s[2]; return [x, x - s[1], s[2] - (x - s[1])]; },
  "b_sys_words.1": ({ n }) => (n[3] - n[1] * n[2]) / (n[0] - n[1]),
  "b_terms.1": ({ m }) => { const g = (x: number) => ev(m[1], { x }); return (g(1) - g(-1)) / 2; },
  "b_terms.2": ({ m }) => ev(m[1], { x: 1 }) - ev(m[1], { x: 0 }),
  "b_var.2": ({ n }) => n[0] * n[1],
  "b_words_eq.1": ({ n }) => n[0] / 3 - 1,
  "b_words_eq.2": ({ n }) => (n[1] - n[0]) / 2,
  "c_abs_pw.1": ({ m }) => ev(m[1], { x: -2.3 }), "c_abs_pw.2": ({ m, n }) => ev(m[1], { x: n[0] - 2.3 }),
  "c_avg.1": ({ f, n }) => (f(0, n[3]) - f(0, n[2])) / (n[3] - n[2]),
  "c_avg.2": ({ m, n }) => { const g = (t: number) => ev(m[0].split("=")[1], { t }); return (g(n[3]) - g(1)) / (n[3] - 1); },
  "c_circle.2": ({ n }) => `\\sqrt{${n[2]} - x^2}`,
  "c_circle_csq.1": ({ m }) => { const g = (x: number, y: number) => ev(m[0].split("=")[0], { x, y }), a = (g(-1, 0) - g(1, 0)) / 4, b = (g(0, -1) - g(0, 1)) / 4; return Math.sqrt(a * a + b * b - g(0, 0)); },
  "c_comp.1": ({ f, m }) => f(0, f(1, +m[2].match(/g\((\d+)\)/)![1])),
  "c_comp_f.1": ({ m }) => `\\sqrt{${m[1].split("=")[1]}}`, "c_comp_f.2": ({ m }) => `(${m[0].split("=")[1]})^2`,
  "c_decomp.1": ({ m }) => m[0].match(/\((.*)\)\^/)![1],
  "c_dist.1": ({ s }) => Math.hypot(s[2] - s[0], s[3] - s[1]),
  "c_dq.1": ({ n }) => `2x + h + ${n[n.length - 1]}`, "c_dq.2": ({ n }) => n[0],
  "c_even.2": ({ n }) => n[1],
  "c_floor.1": ({ n }) => Math.floor(-n[0]),
  "c_fn_eval.1": ({ f, m }) => f(0, ev(m[1].slice(2, -1))),
  "c_fn_expr.1": ({ n }) => `(${n[2]}x)^2 + ${n[1]}`, "c_fn_expr.2": ({ n }) => `${n[0]}x^2 - ${n[1]}`,
  "c_fn_notmul.2": ({ n }) => (n[1] + n[2]) ** 2 - n[1] ** 2,
  "c_fn_xh.1": ({ n }) => `(x+h)^2 - ${n[1]}(x+h)`, "c_fn_xh.2": ({ n }) => `${n[0]}/(x+h)`,
  "c_ha.1": ({ m }) => { const x = 1e9; return Math.round(ev(m[1], { x }) * 1e7) / 1e7; }, "c_ha.2": () => 0,
  "c_intercept.1": ({ n }) => n[1] / n[0], "c_intercept.2": ({ f }) => f(1, 0),
  "c_inv.1": ({ n }) => n[0],
  "c_inv_f.1": ({ n }) => `(x + ${n[1]})/${n[0]}`,
  "c_line_2pt.1": ({ s }) => `(${slopeLine(s)})*(x - (${s[0]})) + (${s[1]})`,
  "c_line_eq.1": ({ n }) => -n[0] / n[1],
  "c_line_pt.1": ({ s }) => `(${s[0]})*(x - (${s[1]})) + (${s[2]})`,
  "c_mid.1": ({ s }) => [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2],
  "c_model.1": ({ n }) => `x*(${n[0]} - 2x)/2`,
  "c_model_c.1": ({ n }) => `x^2 + 4*x*(${n[0]}/x^2)`,
  "c_oblique.1": ({ m }) => { const g = (x: number) => ev(m[0].split("=")[1], { x }), X = 1e6; return `x + (${Math.round(g(X) - X)})`; },
  "c_ops.1": ({ n }) => `${n[0]}x - (${n[1]}x - x^2)`, "c_ops.2": ({ n }) => n[1] * n[3],
  "c_par.1": ({ n }) => -n[1] / n[0],
  "c_parab.1": ({ f, n }) => { const h = n[1] / 2; return [h, f(0, h)]; },
  "c_parab.2": ({ f }) => Math.max(...Array.from({ length: 200 }, (_, i) => f(0, i / 10 - 10))),
  "c_pw.1": ({ n }) => { const [, a, b, c, , v] = n; return v < a ? v * v : b * v + c; },
  "c_pw.2": ({ n }) => n[0] + n[n.length - 1],
  "c_pw_g.1": ({ fig }) => Math.round(circles(fig).find((c) => c.full)!.y * 10) / 10,
  "c_read.1": ({ m, fig }) => Math.round(yAt(fig, +m[1].match(/-?\d+/)![0]) * 4) / 4,
  "c_read.2": ({ m, fig }) => { const c = +m[0].match(/= (-?\d+)/)![1], P = curve(fig)[0]; let k = 0; for (let i = 1; i < P.length; i++) if ((P[i - 1][1] - c) * (P[i][1] - c) < 0 || P[i][1] === c) k++; return k; },
  "c_read_ext.1": ({ fig }) => { const P = curve(fig)[0]; let j = 1; while (P[j + 1][1] >= P[j][1]) j++; return Math.round(P[j][0]); },
  "c_slope.1": ({ s }) => slopeLine(s),
  "c_slope_g.1": ({ fig }) => { const c = circles(fig); return Math.round(((c[1].y - c[0].y) / (c[1].x - c[0].x)) * 12) / 12; },
  "c_slope_mean.1": ({ m }) => ev(m[1], { t: 5 }) - ev(m[1], { t: 4 }),
  "c_var.1": ({ n }) => (n[0] * n[1]) / n[2], "c_var.2": ({ n }) => n[0] ** 2,
  "d_amp.1": ({ m }) => { const v = Array.from({ length: 721 }, (_, i) => ev(m[0].split("=")[1], { x: (i * Math.PI) / 360 })); return Math.round(((Math.max(...v) - Math.min(...v)) / 2) * 100) / 100; },
  "d_amp.2": ({ n }) => (2 * Math.PI) / n[0],
  "d_angles.1": ({ n }) => 180 - n[0] - n[1],
  "d_arc.1": ({ n }) => (n[0] * Math.PI) / n[1], "d_arc.2": ({ n }) => (n[0] ** 2 * n[1]) / 2,
  "d_area.1": ({ n }) => (n[0] * n[1]) / 2,
  "d_area_comp.1": ({ fig }) => { const [a, b, c, d] = labels(fig).map(Number); return a * (b - d) + (a - c) * d; },
  "d_axis.3": ({ m }) => { const t = ev(m[0]); return [Math.cos(t), Math.sin(t)]; },
  "d_circ.1": ({ n }) => Math.PI * n[0] ** 2, "d_circ.2": ({ n }) => Math.PI * n[0],
  "d_cosl.1": ({ n }) => n[0] ** 2 + n[1] ** 2 - 2 * n[0] * n[1] * Math.cos(n[2] * D),
  "d_double.2": ({ n }) => Math.cos(2 * Math.acos(n[0] / n[1])),
  "d_eq_m.1": ({ m }) => { const k = +m[0].match(/\d+/)![0], [l, r] = m[0].split("="); return zeros((x) => ev(l, { x }) - ev(r), 0, 2 * Math.PI, Math.PI / (2 * k)); },
  "d_eq_q.1": ({ m }) => zeros((x) => ev(m[0].split("=")[0], { x }), 0, 2 * Math.PI, Math.PI / 12),
  "d_eq_q.2": ({ m }) => zeros((x) => ev(m[0].split("=")[0], { x }) - ev(m[0].split("=")[1], { x }), 0, 2 * Math.PI, Math.PI / 12),
  "d_inv_c.1": ({ m }) => (/^\\(cos\(\\arcsin|sin\(\\arccos) (2 )?x\)$/.test(m[0]) ? (m[0].includes("2") ? "\\sqrt{1 - 4x^2}" : "\\sqrt{1 - x^2}") : NaN),
  "d_perim.1": ({ n }) => 2 * (n[0] + n[1]),
  "d_pyid.2": ({ n }) => Math.cos(Math.PI - Math.asin(n[0] / n[1])),
  "d_pyth.1": ({ fig }) => { const [a, b] = labels(fig).map(Number); return Math.hypot(a, b); },
  "d_pyth.2": ({ fig }) => { const [, b, c] = labels(fig).map(Number); return Math.sqrt(c * c - b * b); },
  "d_rad.1": ({ n }) => n[0] * D, "d_rad.2": ({ n }) => (n[0] * 180) / n[1],
  "d_ratio.1": ({ fig }) => { const [, b, c] = labels(fig).map(Number); return b / c; }, "d_ratio.2": ({ fig }) => { const [a, b] = labels(fig).map(Number); return b / a; },
  "d_sim.1": ({ fig }) => { const [a, b, c] = labels(fig).map(Number); return (b * c) / a; },
  "d_sim_var.1": ({ n }) => `${n[1]}h/${n[0]}`,
  "d_sinl.1": ({ n }) => (n[0] * n[1] * Math.sin(n[2] * D)) / 2, "d_sinl.2": ({ n }) => (n[2] * Math.sin(n[1] * D)) / Math.sin(n[0] * D),
  "d_solve.1": ({ fig }) => +labels(fig)[2] * Math.sin(30 * D),
  "d_special_tri.1": ({ n }) => Math.hypot(n[0], n[0]), "d_special_tri.2": ({ n }) => n[3] * Math.sin(60 * D),
  "d_surf.1": ({ n }) => n[0] ** 2 + 4 * n[0] * n[1], "d_surf.2": ({ n }) => 2 * Math.PI * n[0] * n[1],
  "d_tan.2": ({ n }) => n[2] / n[0],
  "d_vol.1": ({ n }) => n[0] ** 2 * n[1], "d_vol_cyl.1": ({ n }) => Math.PI * n[0] ** 2 * n[1], "d_vol_cyl.2": ({ n }) => (Math.PI * n[0] ** 2 * n[1]) / 3, "d_vol_cyl.4": ({ n }) => (4 / 3) * Math.PI * n[0] ** 3,
  "e_app.1": ({ m }) => { const g = (t: number) => ev(m[0].split("=")[1], { t }); return bisect((t) => g(t) - 2 * g(0), 0, 1000); },
  "e_comp.1": ({ n }) => n[0] * (1 + n[1] / 100) ** 2,
  "e_exp.1": ({ f, m }) => f(0, +m[1].match(/\d+/)![0]), "e_exp.2": ({ f }) => f(0, -2),
  "e_exp_g.2": ({ f }) => Math.round(f(0, -60)),
  "e_growth.2": ({ n }) => n[1] / 2 ** (n[2] / n[0]),
  "e_inv.2": ({ n }) => `x^{${n[0]}}`,
  "f_arith.1": ({ n }) => n[0] + (n[3] - 1) * (n[1] - n[0]), "f_arith_s.1": ({ n }) => { let t = 0; for (let k = 1; k <= n[3]; k++) t += k; return t; },
  "f_binom.1": ({ m }) => { const g = (x: number) => ev(m[1], { x }); return Math.round((g(3) + g(-3) - 162 - 2 * g(0)) / 18); },
  "f_comb.1": ({ n }) => { let t = 0; for (let i = 0; i < n[1]; i++) for (let j = 0; j < i; j++) t++; return t; },
  "f_counter.1": ({ m }) => ev(m[0], { x: ev(m[1].split("=")[1]) }),
  "f_cx.2": ({ n }) => n[0] * n[1] + 1,
  "f_det.1": ({ n }) => n[0] * n[3] - n[1] * n[2],
  "f_dot.1": ({ s }) => s[0] * s[2] + s[1] * s[3], "f_dot.2": ({ n }) => -n[0] * n[1],
  "f_ellipse.1": ({ n }) => Math.sqrt(n[1]),
  "f_geo.1": ({ n }) => n[0] * (n[1] / n[0]) ** (n[3] - 1), "f_geo_s.1": ({ n }) => { let t = 0; for (let k = 0; k <= n[4]; k++) t += n[3] ** k; return t; },
  "f_geo_inf.1": ({ n }) => { let t = 0; for (let k = 0; k < 200; k++) t += n[0] / n[2] ** k; return t; },
  "f_mat.1": ({ n }) => n[2] * n[6] + n[3] * n[8],
  "f_parabola.1": ({ n }) => n[1] / 4, "f_param.1": ({ n }) => `(x + ${n[0]})^2`,
  "f_pf.1": ({ m }) => { const num = m[0].match(/^\\dfrac\{(.*?)\}\{\(x \+ 1\)/)![1]; return [ev(num, { x: 1 }) / 2, ev(num, { x: -1 }) / -2]; },
  "f_polar.1": ({ m, n }) => { const t = ev(m[0].match(/, (.*)\\right/)![1]); return [n[0] * Math.cos(t), n[0] * Math.sin(t)]; },
  "f_polar.2": ({ s }) => Math.hypot(s[0], s[1]),
  "f_seq.1": ({ n }) => n[2] ** 2 - n[1] * n[2], "f_seq.2": ({ n }) => { const a = n[1]; return 2 * (2 * a + 1) + 1; },
  "f_sigma.1": ({ n }) => { let t = 0; for (let k = 1; k <= n[1]; k++) t += n[2] * k + 1; return t; }, "f_sigma.2": ({ n }) => n[1] * n[2],
  "f_sigma_f.1": ({ m }) => { const n = +m[1].match(/\^\{(\d+)\}/)![1], a = +m[1].match(/k\^2 \+ (\d+)/)![1]; let t = 0; for (let k = 1; k <= n; k++) t += k * k + a; return t; },
  "f_sigma_f.2": ({ m }) => { const c = +(m[0].match(/(\d+) k$/)?.[1] ?? 1); return `${c}*n*(n+1)/(2n^2)`; },
  "f_vec.1": ({ s }) => Math.hypot(s[0], s[1]), "f_vec.2": ({ s }) => [2 * s[1] - s[3], 2 * s[2] - s[4]],
  "m_arith4.1": ({ n }) => (n[0] * n[1]) / 60, "m_arith5.1": ({ n }) => n[0] * (1 + n[1] / 100) * (1 - n[2] / 100),
  "m_arith7.1": ({ n }) => n[0] * n[1] + (n[2] / 100) * n[3],
  "m_arith10.1": ({ n }) => ((n[0] * n[2]) / (n[1] + n[2])) * (n[3] / 100),
  "m_arith11.1": ({ n }) => (n[0] / (n[1] / 60)) * (1 + n[2] / 100),
  "m_alg11.1": ({ m }) => { let t = 0; for (let x = -12; x <= 12; x++) if (Math.abs(ev(m[0].split("=")[0], { x })) < 1e-9) t += x; return t; },
  "m_alg17.1": ({ n }) => `${n[1]}y/(${n[2]}y - ${n[0]}x)`,
  "m_alg19.1": ({ n }) => (-n[0] + Math.sqrt(n[0] ** 2 + 8 * n[1])) / 2,
  "m_alg23.1": ({ n }) => (n[1] / 2) ** 2 - n[2],
  "m_alg27.1": ({ n }) => ((n[0] + n[1]) / 2) * ((n[0] - n[1]) / 2),
  "m_fn1.1": ({ n }) => `2*${n[0]}x + ${n[0]}h - ${n[2]}`,
  "m_fn2.1": ({ s, f }) => `${s[0]}*(x - (${s[s.length - 1]})) + (${f(1, s[s.length - 1])})`,
  "m_fn3.1": ({ n }) => `(x+${n[1]})^2 - (x+${n[1]})`,
  "m_fn6.1": ({ n }) => `(${n[1]}x + ${n[0]})/(x - 1)`,
  "m_fn8.1": ({ n, f }) => f(0, n[2]) + f(0, -n[2]),
  "m_fn9.1": ({ n }) => `2x^2 + 4*x*(${n[0]}/x^2)`, "m_fn10.1": ({ n }) => `x*\\sqrt{${n[0] ** 2} - x^2}`,
  "m_fn11.1": ({ n }) => (n[0] / n[2] - n[0] / n[1]) / (n[2] - n[1]),
  "m_fn12.1": ({ s }) => s[1] - slopeLine(s) * s[0],
  "m_fn13.1": ({ n }) => { const a = n[0], c = n[4], v = n[5], g = Math.abs(-v) - c; return g < 0 ? a - g : g * g; },
  "m_fn14.1": ({ f, n }) => { let k = Infinity; for (let x = -10; x <= 10; x++) k = Math.min(k, f(0, x)); return k + n[n.length - 1]; },
  "m_fn15.1": ({ n }) => `(x-${n[2]})^2 - ${n[1]}(x-${n[2]})`,
  "m_fn16.1": ({ n }) => n[1] * -n[3] + n[6],
  "m_fn17.1": ({ f, m }) => { const y = +m[1].match(/\((\d+)\)/)![1]; return bisect((x) => f(0, x) - y, -100, 100); },
  "m_fn19.1": ({ m, s }) => { const k = +m[1].match(/\\dfrac\{1\}\{(\d+)\}/)![1]; return `-${k}*(x - (${s[0]})) + (${s[1]})`; },
  "m_tr2.1": ({ n }) => Math.sin(2 * (Math.PI - Math.asin(n[0] / n[1]))),
  "m_tr3.1": ({ m }) => zeros((x) => ev(m[0].split("=")[0], { x }), 0, 2 * Math.PI, Math.PI / 12),
  "m_tr6.1": ({ n }) => `\\pi*(h*${n[1]}/${n[0]})^2*h/3`,
  "m_tr8.1": ({ n }) => (n[1] / 360) * Math.PI * n[0] ** 2,
  "m_tr9.1": ({ m }) => { let k = Infinity; for (let i = 0; i < 720; i++) k = Math.min(k, ev(m[0].split("=")[1], { x: (i * Math.PI) / 360 })); return Math.round(k * 100) / 100; },
  "m_tr10.1": ({ n }) => `(\\sin(${n[1]}x))^{${n[0]}}`,
  "m_tr12.1": ({ n }) => { const t = Math.atan(n[0] / n[1]); return Math.sin(t) + Math.cos(t); },
  "m_tr14.1": ({ n }) => 2 * n[0] + n[0] * n[1] * D,
  "m_tr16.1": ({ n }) => Math.sqrt(n[0] ** 2 + n[1] ** 2 - 2 * n[0] * n[1] * Math.cos(n[2] * D)),
  "m_ex2.1": ({ n }) => `${n[1]}x^{${n[0]}}`,
  "m_ex6.1": ({ m }) => { const [N, a, b] = [...m[0].replace("k=1", "").matchAll(/\d+/g)].map(Number); let t = 0; for (let k = 1; k <= N; k++) t += a * k - b; return t; },
  "m_ex8.1": ({ m, n }) => { const e = (c: string) => +(m[2].match(new RegExp(`${c}\\^\\{(\\d+)\\}`))?.[1] ?? 1); return e("p") * n[0] + e("q") * n[1]; },
  "m_ex10.1": ({ n }) => n[0] * Math.log2(n[1] / n[2]),
};
/** Several roots in any order: checked by putting them back. */
const putBack: Record<string, (q: Q, x: number) => number> = {
  "b_sys_non.1": ({ m }, x) => x * x - ev(m[1].split("=")[1], { x }),
  "m_fn5.1": ({ m }, x) => ev(m[0].split("=")[1], { x }) - ev(m[1].split("=")[1], { x }),
};
const read = (v: any): Q => {
  const m = [...v.p.matchAll(/\$([^$]+)\$/g)].map((x: any) => x[1]), t = v.p.replace(/\{,\}/g, ".");
  return { p: v.p, m, fig: v.f ?? "", n: [...t.matchAll(/\d+(?:\.\d+)?/g)].map((x: any) => +x[0]), s: [...t.matchAll(/(-\s?)?\d+(?:\.\d+)?/g)].map((x: any) => +x[0].replace(/\s/g, "")), f: (i, x, y) => ev(m[i].split("=").slice(1).join("="), { x: x ?? NaN, y: y ?? NaN }) };
};

test("typed questions solved again by hand-written code give the key", (t) => {
  const bad: string[] = [], seen = new Set<string>();
  for (const q of inputs) {
    if (!(q.id in solve) && !(q.id in putBack)) continue;
    seen.add(q.id);
    for (const v of q.v) {
      try {
        const Z = read(v);
        if (q.id in putBack) { if (v.a.some((a: string) => Math.abs(putBack[q.id](Z, ev(a))) > 1e-9)) bad.push(`${q.id}: ${v.p} key ${v.a}`); continue; }
        const e = solve[q.id](Z), es = Array.isArray(e) ? e : [e];
        if (es.length !== v.a.length) { bad.push(`${q.id}: ${v.p} has ${v.a.length} answers`); continue; }
        es.forEach((x, i) => { const ok = typeof x === "number" ? Math.abs(x - ev(v.a[i])) < 1e-6 * Math.max(1, Math.abs(x)) : equal(parse(x), parse(v.a[i]), !!v.pos); if (!ok) bad.push(`${q.id}: ${v.p} key ${v.a[i]} but solved ${x}`); });
      } catch (err) { bad.push(`${q.id}: ${v.p} ${err}`); }
    }
  }
  t.diagnostic(`${seen.size} typed templates`);
  assert.equal(bad.length, 0, `${bad.length}\n` + bad.slice(0, 40).join("\n"));
  for (const id of [...Object.keys(solve), ...Object.keys(putBack)]) assert.ok(seen.has(id), `${id} is gone`);
});

// ---- choices: exactly the first option may be true ----
const REL = /(\\leq|\\geq|\\neq|<|>|=)/;
const holds = (s: string, x: number): boolean => { // a chain such as −2 < x ≤ 3
  const p = s.split(REL).map((t) => t.trim());
  if (p.length < 3 || /\\pm/.test(s)) return false;
  for (let i = 0; i + 2 < p.length; i += 2) {
    const a = ev(p[i], { x }), b = ev(p[i + 2], { x }), r = p[i + 1];
    if (!isFinite(a) || !isFinite(b)) return false;
    const eq = Math.abs(a - b) < 1e-9;
    if (!(r === "<" ? a < b && !eq : r === ">" ? a > b && !eq : r === "\\leq" ? a < b || eq : r === "\\geq" ? a > b || eq : r === "=" ? eq : !eq)) return false;
  }
  return true;
};
const inSet = (o: string, x: number): boolean => {
  if (/^Tidak ada$|varnothing/.test(o)) return false;
  if (o === "Semua bilangan real") return true;
  const iv = o.replace(/^\$|\$$/g, "");
  if (/^[[(].*[\])]$/.test(iv)) {
    const one = (t: string) => { const m = t.trim().match(/^([[(])(.+), (.+)([\])])$/)!, e = (u: string) => (u.includes("infty") ? (u.includes("-") ? -Infinity : Infinity) : ev(u)); const a = e(m[2]), b = e(m[3]); return (x > a || (m[1] === "[" && x === a)) && (x < b || (m[4] === "]" && x === b)); };
    return iv.includes("\\cap") ? iv.split("\\cap").every(one) : iv.split("\\cup").some(one);
  }
  return o.split(" atau ").some((t) => t.split(/,? dan /).every((u) => holds(u.replace(/\$/g, ""), x)));
};
const GRID = Array.from({ length: 161 }, (_, i) => i / 2 - 40);
const sameSet = (o: string, f: (x: number) => boolean) => GRID.every((x) => inSet(o, x) === f(x)) && !(/^\$\[.*infty\]\$$/.test(o));
const isPrime = (n: number) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const val = (o: string) => ev(o.replace(/\$/g, ""));
const numsOf = (o: string) => [...o.matchAll(/(-\s?)?\d+(?:\.\d+)?/g)].map((x) => +x[0].replace(/\s/g, ""));
const max = (all: string[]) => Math.max(...all.map(val)), same = (a: string, b: string) => equal(parse(a), parse(b), true);
const fnOf = (o: string) => (x: number) => ev(o.replace(/\$/g, "").replace(/^y =/, ""), { x });
const fitsPlot = (o: string, fig: string) => { const g = fnOf(o); return curve(fig).every((c) => c.length > 5 && c.every(([x, y]) => { const e = 0.05; const lo = Math.min(g(x - e), g(x), g(x + e)), hi = Math.max(g(x - e), g(x), g(x + e)); return isNaN(lo) || isNaN(hi) ? Math.abs(x) < 0.1 : y > lo - 0.08 && y < hi + 0.08; })); };
type M = Q & { o: string[] };
const domain = ({ m }: M) => (x: number) => isFinite(ev(m[0].split("=")[1], { x }));
const solves = ({ m }: M) => (x: number) => holds(m[0], x);
const parts = (o: string) => [...o.matchAll(/\$([^$]+)\$/g)].map((x) => x[1]);
const pt = (o: string) => { const s = o.replace(/[$()\\]|left|right/g, "").split(", "); return s.map((t) => ev(t.replace(/^frac/, "\\frac"))); };

const truth: Record<string, (o: string, q: M) => boolean> = {
  "a_compare.1": (o, q) => val(o) === max(q.o), "a_dec_place.1": (o, q) => val(o) === max(q.o), "a_fr_comp.1": (o, q) => val(o) === max(q.o),
  "a_fr_comp.2": (o) => val(o) > 0.5 + 1e-12,
  "a_divis.1": (o) => val(o) % 3 === 0, "a_divis.2": (o) => val(o) % 9 === 0,
  "a_estimate.1": (o, q) => { const r = q.n[0] * q.n[1], d = (x: string) => Math.abs(val(x) - r); return q.o.every((x) => d(x) >= d(o)); },
  "a_factors.1": (o, q) => q.n[0] % val(o) === 0,
  "a_fr_mean.2": (o, q) => same(q.m[0], o.replace(/\$/g, "")),
  "a_fr_sign.1": (o, q) => Math.abs(val(o) - ev(q.m[0])) > 1e-9,
  "a_neg_order.1": (o, q) => q.o.every((x) => val(x) >= val(o)),
  "a_neg_order.2": (o, q) => { const X = +q.fig.match(/<circle[^>]*cx="([\d.]+)"/)![1], t = [...q.fig.matchAll(/<text x="([\d.]+)" y="46"[^>]*>(\d)</g)].map((x) => [+x[1], +x[2]]); return Math.abs((X - t[0][0]) / (t[1][0] - t[0][0]) - val(o)) < 0.05; },
  "a_prime.1": (o) => isPrime(val(o)),
  "a_primefac.1": (o, q) => val(o) === q.n[0] && [...o.matchAll(/(\d+)(\^)?/g)].filter((_, i, a) => !(i && a[i - 1][2])).every((x) => isPrime(+x[1]) || !/\^/.test(o)) && !/\$\d+ \\times \d+\$/.test(o),
  "a_props.1": (o, q) => val(o) === ev(q.m[0]), "a_props.2": (o) => holds(o.replace(/\$/g, ""), 0),
  "a_realset.1": (o) => /sqrt/.test(o) && val(o) % 1 !== 0,
  "a_sqrt_est.1": (o, q) => { const [a, b] = numsOf(o), r = ev(q.m[0]); return a < r && r < b; },
  "b_abs_def.1": (o, q) => [1, 2.5, 7].every((d) => Math.abs(ev(o.replace(/\$/g, ""), { x: q.n[0] - d }) - d) < 1e-9),
  "b_eq_sol.1": (o, q) => holds(q.m[0], numsOf(o)[0]),
  "b_q_disc.1": (o, q) => { const d = q.n[1] ** 2 - 4 * q.n[2]; return o === (d > 0 ? "Dua" : d === 0 ? "Satu" : "Tidak ada"); },
  "b_rat_cancel.2": (o) => { const m = o.match(/^\$\\dfrac\{(.*)\}\{(.*)\}\$$/)!; return m[2] === "x" && Math.abs(ev(m[1], { x: 0 })) < 1e-9; },
  "b_rat_split.2": (o) => { const [l, r] = o.replace(/\$/g, "").split(" = "); return same(l, r); },
  "b_ineq_not.1": (o, q) => { const X = [...q.fig.matchAll(/<circle class="(pt|op)" cx="([\d.]+)"/g)], at = (c: string) => (+c - 16) / 248 * 12 - 6; const [a, b] = X.map((c) => Math.round(at(c[2]))); return o === `$${X[0][1] === "pt" ? "[" : "("}${a}, ${b}${X[1][1] === "pt" ? "]" : ")"}$`; },
  "b_set.1": (o, q) => sameSet(o, (x) => inSet(`$${q.m[0]}$`, x)),
  "b_set.2": (o, q) => sameSet(o, (x) => holds(q.m[0], x) || holds(q.m[1], x)),
  "b_sign.1": (o, q) => { const [a, b] = pt(q.m[0]), v = [0.1, 0.5, 0.9].map((t) => Math.sign(ev(q.m[1], { x: a + t * (b - a) }))); return o === (v.every((s) => s < 0) ? "Negatif" : v.every((s) => s > 0) ? "Positif" : "Berubah-ubah"); },
  "b_sign.2": (o, q) => { const a = q.n[0], l = ev(q.m[1], { x: a - 0.01 }), r = ev(q.m[1], { x: a + 0.01 }); return o === (l > 0 && r > 0 ? "Tetap positif" : "?"); },
  "b_sign.3": (o, q) => { const a = -q.n[0], v = [0.1, 1, 9].map((t) => Math.sign(ev(q.m[1], { x: a - t }))); return o === (v.every((s) => s > 0) ? "Positif" : "?"); },
  "b_words.1": (o, q) => { const k = { dua: 2, tiga: 3, empat: 4, lima: 5 }[q.p.match(/dari (\w+) kali/)![1] as "dua"]; return same(o.replace(/\$/g, ""), `${k}x - ${q.n[0]}`); },
  "b_words.2": (o, q) => same(o.replace(/\$/g, ""), `w(w+${q.n[0]})`),
  "c_circle.1": (o, q) => { const [h, k] = pt(parts(o)[0]), r = +parts(o)[1].split("=")[1]; const [l, R] = q.m[0].split("="); return [0, 1, 2, 3].every((t) => Math.abs(ev(l, { x: h + r * Math.cos(t), y: k + r * Math.sin(t) }) - ev(R)) < 1e-9); },
  "c_coord.1": (o, q) => { const c = circles(q.fig)[0], [a, b] = pt(o); return Math.abs(c.x - a) < 0.05 && Math.abs(c.y - b) < 0.05; },
  "c_end.1": (o, q) => o === (ev(q.m[1], { x: 1e6 }) > 0 ? "makin positif tanpa batas" : "makin negatif tanpa batas"), "c_end.2": (o, q) => o === (ev(q.m[1], { x: 1e6 }) > 0 ? "makin positif tanpa batas" : "makin negatif tanpa batas"),
  "c_even.1": (o) => [1.3, 2.6].every((x) => Math.abs(fnOf(o.replace("f(x)", "y"))(x) + fnOf(o.replace("f(x)", "y"))(-x)) < 1e-9),
  "c_one.1": (o) => { const v = GRID.map(fnOf(o)); return v.every((y, i) => !i || y > v[i - 1]); },
  "c_line_eq.2": (o, q) => fitsPlot(o, q.fig), "c_sh_h.2": (o, q) => fitsPlot(o, q.fig), "c_transf.1": (o, q) => fitsPlot(o, q.fig), "e_exp_g.1": (o, q) => fitsPlot(o, q.fig),
  ...Object.fromEntries([1, 2, 3, 4, 5].map((k) => [`c_g_basic.${k}`, (o: string, q: M) => fitsPlot(o, q.fig)])),
  "c_meet.1": (o, q) => { const [f, g] = curve(q.fig); const F = (x: number) => f[0][1] + ((x - f[0][0]) * (f[f.length - 1][1] - f[0][1])) / (f[f.length - 1][0] - f[0][0]); return g.every(([x, y]) => Math.abs(F(x) - y) < 0.12 || inSet(o, x) === F(x) > y); },
  "c_read_sign.1": (o, q) => { const neg = q.m[0].includes("<"); return curve(q.fig)[0].every(([x, y]) => Math.abs(y) < 0.12 || inSet(o, x) === (neg ? y < 0 : y > 0)); },
  "c_read_inc.1": (o, q) => { if (/tidak/.test(o)) return false; const P = curve(q.fig)[0]; return P.every(([x, y], i) => { if (i < 2 || i > P.length - 3) return true; const d = P[i + 2][1] - P[i - 2][1]; return Math.abs(d) < 0.12 || inSet(o, x) === d < 0; }); },
  "c_str.1": (o, q) => { const [a, b] = pt(q.m[0]), k = +q.m[2].match(/= (\d+)f/)![1]; return pt(o).join() === [a, k * b].join(); },
  "c_str.2": (o, q) => { const [a, b] = pt(q.m[0]), k = +q.m[2].match(/f\((\d+)x/)![1]; return pt(o).join() === [a / k, b].join(); },
  "c_inv_g.1": (o, q) => { const [a, b] = pt(q.m[0]), r = pt(o); return Math.abs(r[0] - b) < 1e-9 && Math.abs(r[1] - a) < 1e-9; },
  "c_va.2": (o, q) => { const v = [...parts(o)].filter((t) => t.startsWith("x")).map((t) => ev(t.split("=")[1])); const g = (x: number) => Math.abs(ev(q.m[0].split("=")[1], { x: x + 1e-7 })) > 1e4; return v.length === 2 && v.every(g); },
  "c_dom_fr.1": (o, q) => { const ex = new Set(parts(o).map((t) => ev(t.split("=")[1]))); return GRID.every((x) => isFinite(ev(q.m[0].split("=")[1], { x })) === !ex.has(x)); },
  "d_phase.1": (o, q) => { const [l, r] = q.m[0].split("="); return [0.3, 1.1, 2.7].every((x) => Math.abs(ev(l, { x }) - ev(r, { x, c: val(o) })) < 1e-9); },
  "d_g_tan.1": (o, q) => { const s = parts(o)[0], a = s.includes("pm") ? ev(s.split("\\pm")[1]) : 0; const g = (x: number) => Math.abs(ev(q.m[0].split("=")[1], { x: x + 1e-6 })) > 1e4; if (!g(a)) return false; for (let k = 1; k < 48; k++) if ((k * Math.PI) / 48 < a - 1e-6 && g((k * Math.PI) / 48)) return false; return true; },
  "d_g_sin.1": (o, q) => trigPlot(o, q.fig), "d_g_sin.2": (o, q) => trigPlot(o, q.fig), "d_g_sin.3": (o, q) => trigPlot(o, q.fig),
  "d_uc.2": (o) => { const [l, r] = o.replace(/\$/g, "").split("="); return !l.includes("tan") && Math.abs(ev(r)) > 1; },
  "d_quad.1": (o, q) => { const a = { I: 45, II: 135, III: 225, IV: 315 }[o as "I"]! * D; return q.m.slice(0, 2).every((c) => { const [l, , r] = c.split(REL); const v = evaluate(parse(l), { th: a + 0.1 }); return c.includes("<") ? v < +r : v > +r; }); },
  "d_quad.2": (o, q) => { const a = { II: 135, III: 225, IV: 315 }[q.p.match(/kuadran (\w+)/)![1] as "II"]! * D, f = [Math.sin(a), Math.cos(a), Math.tan(a)]; return o === "semuanya" ? f.every((v) => v > 0) : evaluate(parse(o.replace(/\$/g, "")), { th: a }) > 0; },
  "d_tan_val.2": (o, q) => { const v = ev(q.m[0]); return o === "tidak terdefinisi" ? !isFinite(v) : isFinite(v) && Math.abs(val(o) - v) < 1e-9; },
  "d_verify.1": (o) => { const [l, r] = o.replace(/\$/g, "").split(" = "); return equal(parse(l), parse(r)); },
  "e_log.1": (o) => holds(o.replace(/\$/g, ""), 0),
  "e_growth.1": (o, q) => [1, 2, 3].every((t) => Math.abs(ev(o.replace(/\$/g, ""), { t }) - q.n[0] * (1 + q.n[1] / 100) ** t) < 1e-6),
  "f_counter.2": (o) => { const [a, b] = parts(o).map((t) => ev(t.split("=")[1])); return Math.abs(a + b) !== Math.abs(a) + Math.abs(b); },
  "f_cx_root.1": (o, q) => { const [a, , i] = [...o.matchAll(/(-?\d+) \\pm (\d+)(i?)/g)].map((x) => [+x[1], +x[2], x[3]] as const)[0], b = +o.match(/pm (\d+)/)![1]; return i === "i" && 2 * a === q.n[1] && a * a + b * b === q.n[2]; },
  "f_hyper.1": (o, q) => { if (o.includes("x =")) return false; const k = ev(o.replace(/\$/g, "").split("\\pm")[1], { x: 1 }); return Math.abs(k * k - q.n[3] / q.n[1]) < 1e-9; },
  "f_conic.1": (o) => o === "hiperbola", "f_conic.2": (o) => o === "elips",
  "m_alg24.1": (o, q) => { const [l] = q.m[0].split("="); return [[1, 2], [3, -1], [0.5, 4]].every(([x, y]) => Math.abs(ev(o.replace(/\$/g, ""), { x, y, z: ev(l, { x, y }) }) - ev(q.m[1], { x, y })) < 1e-9); },
  "m_fn7.1": (o, q) => { const [v, h] = parts(o), g = (x: number) => ev(q.m[0].split("=")[1], { x }); if (/pm/.test(h)) return false; const X = v.includes("pm") ? [1, -1].map((s) => s * +v.match(/\d+/)![0]) : [+v.match(/\d+/)![0]]; return X.length === 2 && X.every((x) => Math.abs(g(x + 1e-7)) > 1e4) && Math.abs(g(1e7) - +h.split("=")[1]) < 1e-6; },
  "m_tr13.1": (o, q) => { const g = (x: number) => ev(q.m[0].split("=")[1], { x }), [A, T, H] = parts(o).map((t) => ev(t)); const v = Array.from({ length: 7201 }, (_, i) => g((i * Math.PI) / 3600)), hi = Math.max(...v), lo = Math.min(...v); return Math.abs((hi - lo) / 2 - A) < 1e-3 && Math.abs(hi - H) < 1e-3 && Math.abs(T - (2 * Math.PI) / +q.m[0].match(/sin\((\d+)x/)![1]) < 1e-9; },
};
const trigPlot = (o: string, fig: string) => { const g = fnOf(o); return [...fig.matchAll(/<path class="c1" d="([^"]*)"/g)].every((c) => [...c[1].matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].every((q) => Math.abs(g((+q[1] - 12) / 216 * 3 * Math.PI - Math.PI) - (2 - (+q[2] - 12) / 124 * 4)) < 0.08)); };
const sets = new Set("b_abs_eq.2 b_abs_ineq.1 b_abs_ineq.2 b_eq_types.1 b_eq_types.2 b_ineq.1 b_ineq_comp.1 b_ineq_flip.1 b_ineq_flip.2 b_ineq_not.2 b_ineq_poly.1 b_ineq_poly.2 b_ineq_q.1 b_ineq_q.2 b_ineq_rat.1 b_ineq_rat.2 b_rat_eq.2 m_alg14.1 m_alg15.1 m_alg16.1 m_alg26.1".split(" "));
const doms = new Set("c_dom_mix.1 c_dom_mix.2 c_dom_rt.1 e_dom.1 m_fn4.1 m_fn18.1 m_ex5.1".split(" "));

test("in a choice question only the first option is right", (t) => {
  const bad: string[] = [], seen = new Set<string>(), left = new Set<string>();
  for (const q of qs.filter((q) => q.kind === "mc")) for (const v of q.v) {
    const Z = { ...read(v), o: v.o } as M;
    const eqv = v.p.replace(/\\alpha/g, "x").replace(/\\beta/g, "y").match(/^(?:Bentuk paling sederhana dari )?\$([^$=]+)\$ (?:untuk [^?]*?)?(?:sama dengan|artinya|adalah)$/) ?? v.p.match(/^Untuk semua bilangan real \$x\$, \$([^$]+)\$ sama dengan$/) ?? v.p.match(/^Mana yang sama dengan \$([^$]+)\$/);
    try {
      const f = truth[q.id] ?? (sets.has(q.id) ? (o: string) => sameSet(o, solves(Z)) : doms.has(q.id) ? (o: string) => sameSet(o, domain(Z)) : null);
      if (f) { seen.add(q.id); const r = v.o.map((o: string) => f(o, Z)); if (!r[0] || r.slice(1).some(Boolean)) bad.push(`${q.id}: ${v.p} ${v.o.map((o: string) => (o.startsWith("<svg") ? "fig" : o)).join(" / ")} -> ${r}`); }
      else if (eqv) {
        const e = parse(eqv[1]), pos = !/semua bilangan real/.test(v.p);
        const r = v.o.map((o: string) => { const k = o.match(/^\$([^$]+)\$/); if (!k) return null; try { return equal(e, parse(k[1].replace(/\\alpha/g, "x").replace(/\\beta/g, "y")), pos); } catch { return null; } });
        if (r[0] === null) { left.add(q.id); continue; }
        seen.add(q.id);
        if (!r[0] || r.slice(1).some((x: any) => x === true)) bad.push(`${q.id}: ${v.p} ${v.o.join(" / ")} -> ${r}`);
      } else left.add(q.id);
    } catch (err) { bad.push(`${q.id}: ${v.p} ${v.o[0].slice(0, 60)} ${err}`); }
  }
  t.diagnostic(`${seen.size} choice templates; not covered: ${[...left].join(" ")}`);
  assert.equal(bad.length, 0, `${bad.length}\n` + bad.slice(0, 60).join("\n"));
  assert.ok(seen.size > 130);
});
