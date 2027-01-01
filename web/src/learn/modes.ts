import { formulas } from "./formulas.ts";
import type { Skill } from "../data.ts";

// Family members are individually measured. A short answer alone does not
// make a procedure (e.g. factoring a quadratic) a retrieval drill.
const speed = new Set(`
  a_add a_sub a_mulfact a_divfact a_sqrt a_ns_cubes a_ns_pow2 a_ns_pow35
  d_special d_ns_pyth_prim a_ns_frac_dec
  a_neg_add a_neg_sub a_neg_mul_sign a_neg_mul a_neg_div a_neg_add_same
  a_neg_add_diff a_neg_sub_neg a_fr_recip a_ns_pair10 a_ns_mul_pair
  a_ns_pct_bench a_ns_frac_comp a_ns_missing d_quad_sign d_axis
  d_sin_special d_cos_special d_tan_val d_special_r
`.trim().split(/\s+/));
// Broad lesson IDs still accept drill links but are never scored as a single fact.
export const trigLessons = new Set(["d_axis","d_sin_special","d_cos_special","d_tan_val","d_special_r"]);
export const isSpeed = (n?: Skill) => !!n && (!!n.auto?.group || speed.has(n.id));
export const isMemory = (n?: Skill) => !!n?.auto?.q.length && !isSpeed(n) && Object.hasOwn(formulas, n.id);
