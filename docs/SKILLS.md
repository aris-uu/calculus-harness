# Course skills: shared ids

Several people write content at the same time, so these ids are fixed. Each must exist, in the file named. Add more where a skill would otherwise be too big (keep the prefix), and refer to other files only through ids in this list or in the existing foundation files.

| File, strand, prefix | Skills |
|---|---|
| `h_limit.py`, strand `L` "Limit dan kekontinuan" | l_idea (meaning, table and graph), l_onesided, l_laws, l_subst, l_factor, l_conj, l_frac (complex fraction), l_pw, l_def (precise definition), l_squeeze, l_sinx (sin x / x), l_trig2, l_atinf (x to infinity), l_infinite, l_asym, l_cont, l_cont_pw, l_ivt |
| `i_deriv.py`, strand `T` "Turunan" | t_idea (rate and slope), t_notation (what f', d/dx, dy/dx ask for), t_def (from the definition), t_at (f'(a): differentiate, then substitute), t_diffable, t_pow, t_lin (sums, constant multiples), t_prod, t_quot, t_tangent, t_sincos, t_trig4 (tan, sec, csc, cot), t_layers (outer and inner function), t_chain, t_chain_pow (powers of trig functions), t_chain3 (three layers), t_chain_mix (with product or quotient), t_high, t_motion, t_implicit, t_implicit2 (second derivative), t_rel_setup, t_related, t_linapprox, t_diff |
| `j_apps.py`, strand `P` "Penggunaan turunan" | p_crit, p_absmax, p_mono, p_first, p_concave, p_second, p_open (extrema on open intervals), p_sketch, p_opt_model, p_opt, p_rolle, p_mvt, p_anti, p_anti_trig, p_anti_gen (generalised power rule), p_ivp, p_sep (separable equations) |
| `k_integral.py`, strand `I` "Integral" | i_sigma_area, i_def, i_geom (integral as area), i_prop, i_ftc1, i_ftc1_chain, i_ftc2, i_sub, i_sub_def, i_sym, i_mvt, i_trap, i_simpson, i_area, i_area_y, i_disk, i_washer, i_shell, i_slice, i_arclen, i_work_spring, i_work_pump, i_mass1 (points on a line), i_mass2 (laminas) |
| `l_transc.py`, strand `X` "Fungsi transenden" | x_ln_d, x_ln_int, x_logdiff, x_inv, x_inv_d, x_exp_d, x_exp_int, x_gen_exp, x_gen_log, x_powtower (f(x)^g(x)), x_growth, x_cooling, x_ode1, x_invtrig, x_invtrig_d, x_invtrig_int, x_hyp, x_hyp_d, x_hyp_inv |

Topics (`topic=`) are the ids in `gates.py`. Levels (`lv`) of course skills run from 5.0 to 7.5, never lower than what they require. A skill's `req` names the few skills directly below it, foundation skills included: they are where a stuck student is sent.
