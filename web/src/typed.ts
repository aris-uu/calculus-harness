// Choice questions as typed ones, for the drills: seeing the options makes recognising do for knowing. The content itself keeps its choices, for the lessons.
import { isInput, type ChoiceVariant, type InputVariant, type Question, type Variant } from "./data.ts";
import { L } from "./i18n.ts";
import { strip } from "./math.ts";

const one = (s: string) => { const m = /^\$([^$]+)\$$/.exec(s.trim()); return m ? strip(m[1]) : null; };
/** What to write, where only the options showed it. */
const ASK: Record<string, () => string> = {
  "b_exp_negx.1": () => L("Tulis tanpa pecahan:", "Write without a fraction:"),
  "b_exp_negx.2": () => L("Tulis tanpa pangkat negatif:", "Write without a negative exponent:"),
  "b_exp_negx.3": () => L("Tulis dengan pangkat negatif:", "Write with a negative exponent:"),
  "b_exp_fr.1": () => L("Tulis sebagai pangkat:", "Write as a power:"),
  "b_exp_fr.2": () => L("Tulis sebagai pangkat:", "Write as a power:"),
  "b_exp_radx.1": () => L("Tulis sebagai pangkat:", "Write as a power:"),
  "b_exp_radx.2": () => L("Tulis sebagai pangkat:", "Write as a power:"),
  "b_coef_pow.2": () => L("Jabarkan:", "Expand:"),
};
const FORM: Record<string, string> = {
  "b_dist_sign.1": "expanded",
  "b_rad_sq.1": "surd",
  "b_coef_pow.2": "expanded",
  "b_exp_negx.1": "nofrac",
  "b_exp_negx.2": "nonegpow",
  "b_exp_negx.3": "negpow",
  "b_exp_fr.1": "singlepow",
  "b_exp_fr.2": "singlepow",
  "b_exp_radx.1": "negpow",
  "b_exp_radx.2": "negpow",
};
/** Nothing to work out when typed: the answer is a name or a convention. Their skills have other questions. */
const LEAVE = new Set(["e_ln.2", "d_tan_val.2"]);

/** Skills that are about recognising or choosing a sign/form: these keep their choices. */
const TAP = new Set(["t_pick", "a_ns_divis_fast", "a_ns_prime", "i_ns_usub", "i_ns_method", "l_ns_form", "a_neg_mul_sign", "d_quad_sign", "d_tan_90", "d_tan_270", "b_fac_sign", "b_fac_cubes", "c_hv"]);
/** One question to type. A choice between names stays as it is: which rule fits is a matter of recognising. null: not for a drill. */
export function typed(q: Question, v: Variant): Variant | null {
  if (isInput(v)) return v;
  if (q.kind !== "mc" || LEAVE.has(q.id)) return null;
  if (q.id.startsWith("d_sign_") || TAP.has(q.id.split(".")[0])) return v;
  const c = v as ChoiceVariant, keep = { ...(c.f ? { f: c.f } : {}), ...(c.st ? { st: c.st } : {}) };
  const a = one(c.o[0]);
  if (a === null) return null;
  const bad = c.o.slice(1).flatMap((o, i) => { const x = one(o); return x === null ? [] : [[x, c.t?.[i + 1] ?? "", ...(c.m?.[i + 1] ? [c.m[i + 1]] : [])]]; });
  const math = /\$[^$]+\$/.exec(c.p)?.[0];
  return { ...keep, p: ASK[q.id] && math ? `${ASK[q.id]()} ${math}` : c.p, a: [a], bad, ...(FORM[q.id] ? { form: FORM[q.id] } : {}) } as InputVariant;
}
