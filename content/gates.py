"""Topics: every skill is in exactly one (build.py checks it). What a topic needs beforehand is not written here: it follows from the graph.
The calculus skills name their topic themselves (topic=<id> in h_limit.py and later files), the others are listed here.
The order is the order on the topics page; a topic stands under the area of its first skill."""
from dsl import basic, gate

# A  numbers
gate("whole", "Bilangan bulat", "Whole numbers", "a_place a_compare a_round a_add a_sub a_mulfact a_divfact a_mulmulti a_divlong a_equals a_props a_order a_zero a_estimate")
gate("factors", "Faktor dan kelipatan", "Factors and multiples", "a_factors a_divis a_prime a_primefac a_gcf a_lcm")
gate("negative", "Bilangan negatif", "Negative numbers", "a_neg_order a_neg_add a_neg_sub a_neg_mul a_neg_div a_order_neg a_abs")
gate("fractions", "Pecahan", "Fractions", "a_fr_mean a_fr_line a_fr_equiv a_fr_simp a_fr_mixed a_fr_comp a_fr_int a_fr_add1 a_fr_add a_fr_addint a_fr_mul a_fr_of a_fr_div a_fr_complex a_fr_sign a_fr_neg")
gate("decimals", "Desimal dan persen", "Decimals and percent", "a_dec_place a_dec_add a_dec_mul a_dec_div a_dec_fr a_pct a_pct_of a_pct_change a_pct_rev")
gate("ratio", "Perbandingan dan satuan", "Ratios and units", "a_ratio a_proportion a_rate a_units a_units2")
gate("powers", "Pangkat dan akar bilangan", "Powers and roots of numbers", "a_pow a_pow_neg a_pow_frac a_sqrt a_sqrt_est a_cbrt a_sci a_realset")

# B  algebra
gate("expr", "Bentuk aljabar", "Algebraic expressions", "b_var b_eval b_eval_neg b_eval_fr b_coef_pow b_terms b_like b_unlike b_dist b_dist_neg b_dist_sub b_words")
gate("linear", "Persamaan linear", "Linear equations", "b_eq_sol b_eq1 b_eq2 b_eq_both b_eq_paren b_eq_frac b_eq_types b_param b_formula b_formula2 b_words_eq")
gate("systems", "Sistem persamaan", "Systems of equations", "b_sys b_sys_words b_sys_non b_sys3")
gate("exponents", "Sifat pangkat", "Laws of exponents", "b_exp_prod b_exp_quot b_exp_pow b_exp_dist b_exp_zero b_exp_neg b_exp_negx b_exp_fr b_exp_fr_eval b_exp_fr_ops b_exp_radx")
gate("radicals", "Bentuk akar", "Radicals", "b_rad_simp b_rad_mul b_rad_add b_rad_sum b_rad_var b_rat_den b_conj b_rad_eq")
gate("polynomials", "Perkalian dan pembagian polinom", "Multiplying and dividing polynomials", "b_poly b_poly_add b_foil b_sq b_diffsq b_polymul b_cube b_pdiv b_remainder")
gate("factoring", "Pemfaktoran", "Factoring", "b_fac_gcf b_fac_tri b_fac_tri2 b_fac_ds b_fac_ps b_fac_group b_fac_cubes b_fac_full b_fac_common b_fac_exp b_poly_roots")
gate("quadratic", "Persamaan kuadrat", "Quadratic equations", "b_zero b_q_fac b_q_sqrt b_q_csq b_q_form b_q_disc b_q_sub b_q_words")
gate("rational", "Pecahan aljabar", "Rational expressions", "b_rat_undef b_rat_simp b_rat_cancel b_rat_opp b_rat_mul b_rat_add1 b_rat_add b_rat_complex b_rat_split b_rat_eq f_pf")
gate("ineq", "Pertidaksamaan dan nilai mutlak", "Inequalities and absolute value", "b_ineq_not b_ineq b_ineq_flip b_set b_ineq_comp b_sign b_ineq_q b_ineq_poly b_ineq_rat b_abs_def b_abs_eq b_abs_ineq")

# C  functions and graphs
gate("coords", "Garis dan lingkaran", "Lines and circles", "c_coord c_slope c_slope_g c_slope_mean c_line_eq c_line_pt c_line_2pt c_hv c_par c_intercept c_dist c_mid c_circle c_circle_csq")
gate("functions", "Fungsi", "Functions", "c_fn c_vert c_fn_eval c_fn_expr c_fn_xh c_fn_notmul c_dq c_avg c_dom_fr c_dom_rt c_dom_mix c_pw c_abs_pw c_floor c_ops c_even")
gate("composition", "Komposisi dan invers", "Composition and inverses", "c_comp c_comp_f c_decomp c_decomp3 c_one c_inv c_inv_f c_inv_g")
gate("graphs", "Membaca dan menggeser grafik", "Reading and moving graphs", "c_read c_read_sign c_read_inc c_read_ext c_meet c_g_basic c_sh_v c_sh_h c_refl c_str c_transf c_parab c_pw_g")
gate("polygraphs", "Grafik polinom dan fungsi rasional", "Graphs of polynomials and rational functions", "c_end c_mult c_poly_g c_va c_ha c_oblique c_rat_g")
gate("modelling", "Memodelkan dengan fungsi", "Modelling with functions", "c_var c_model c_model_c")

# D  geometry and trigonometry
gate("geometry", "Luas, volume, dan kesebangunan", "Area, volume and similarity", "d_pyth d_perim d_area d_area_comp d_circ d_angles d_sim d_sim_var d_vol d_vol_cyl d_surf")
gate("triangles", "Trigonometri segitiga", "Triangle trigonometry", "d_ratio d_special_tri d_special d_solve d_sinl d_cosl")
gate("trigfn", "Lingkaran satuan dan nilai trigonometri", "The unit circle and trig values", "d_rad d_arc d_uc d_trig_fn d_trig_pow d_quad d_axis d_special_r d_ref d_tan d_tan_val d_period d_parity")
gate("triggraphs", "Grafik trigonometri", "Trig graphs", "d_g_sin d_amp d_phase d_g_tan")
gate("identities", "Identitas trigonometri", "Trig identities", "d_pyid d_pyid2 d_simp d_cof d_sum d_double d_half d_prod d_verify")
gate("trigeq", "Persamaan dan invers trigonometri", "Trig equations and inverses", "d_eq d_eq_q d_eq_m d_inv d_inv_r d_inv_c")

# E  exponentials and logarithms
gate("expfn", "Fungsi eksponen", "Exponential functions", "e_exp e_lin_exp e_exp_g e_e e_growth e_comp")
gate("logs", "Logaritma", "Logarithms", "e_log e_log_val e_ln e_inv e_log_prod e_log_pow e_log_not e_log_exp e_base e_dom e_log_g")
gate("expeq", "Persamaan eksponen dan logaritma", "Exponential and logarithmic equations", "e_eq_same e_eq_exp e_eq_log e_app")

# F  sequences, logic and the rest of precalculus
gate("sequences", "Barisan dan deret", "Sequences and series", "f_seq f_arith f_arith_s f_geo f_geo_s f_geo_inf f_sigma f_sigma_p f_sigma_f")
gate("counting", "Kombinasi dan binomial", "Combinations and the binomial theorem", "f_fact f_comb f_binom")
gate("logic", "Logika dan pembuktian", "Logic and proof", "f_logic f_counter f_quant f_induct")
gate("conics", "Irisan kerucut", "Conic sections", "f_ellipse f_parabola f_hyper f_conic")
gate("polar", "Koordinat polar dan persamaan parametrik", "Polar coordinates and parametric equations", "f_polar f_param")
gate("complex", "Bilangan kompleks", "Complex numbers", "f_cx f_cx_root")
gate("vectors", "Vektor dan matriks", "Vectors and matrices", "f_vec f_dot f_mat f_det")

# L  limits
gate("limit", "Limit", "Limits")
gate("limit_trig", "Limit trigonometri", "Trigonometric limits")
gate("limit_inf", "Limit tak hingga dan di tak hingga", "Limits at infinity")
gate("cont", "Kekontinuan", "Continuity")
gate("limit_def", "Definisi limit yang tepat", "Precise definition of a limit")

# T  derivatives
gate("deriv_def", "Definisi turunan", "Definition of the derivative")
gate("deriv_rules", "Aturan turunan", "Differentiation rules")
gate("deriv_trig", "Turunan fungsi trigonometri", "Derivatives of trig functions")
gate("chain", "Aturan rantai", "Chain rule")
gate("higher", "Turunan tingkat tinggi", "Higher derivatives")
gate("implicit", "Turunan implisit", "Implicit differentiation")
gate("related", "Laju yang berkaitan", "Related rates")
gate("linapprox", "Hampiran linear dan diferensial", "Linear approximation")

# P  using derivatives
gate("extrema", "Nilai maksimum dan minimum", "Maxima and minima")
gate("sketch", "Sketsa grafik dengan turunan", "Curve sketching")
gate("optim", "Masalah optimasi", "Optimisation")
gate("mvt", "Teorema nilai rata-rata", "Mean value theorem")
gate("antideriv", "Antiturunan", "Antiderivatives")
gate("ode", "Pengantar persamaan diferensial", "Introduction to differential equations")

# I  integrals
gate("riemann", "Jumlah Riemann dan integral tentu", "Riemann sums and definite integrals")
gate("ftc", "Teorema dasar kalkulus", "Fundamental theorem of calculus")
gate("subst", "Integral substitusi", "Integration by substitution")
gate("mvtint", "Teorema nilai rata-rata integral", "Mean value theorem for integrals")
gate("numint", "Integrasi numerik", "Numerical integration")
gate("area", "Luas antara kurva", "Area between curves")
gate("volume", "Volume benda putar", "Volumes of revolution")
gate("arclen", "Panjang kurva", "Arc length")
gate("work", "Kerja", "Work")
gate("mass", "Momen dan pusat massa", "Moments and centre of mass")

# X  exponentials, logarithms and their relatives in calculus
gate("lnexp", "Turunan dan integral ln dan eˣ", "Calculus of ln and eˣ")
gate("growth", "Pertumbuhan dan peluruhan", "Exponential growth and decay")
gate("ode1", "Persamaan diferensial linear orde satu", "First-order linear differential equations")
gate("invtrig", "Fungsi invers trigonometri", "Inverse trigonometric functions")
gate("hyper", "Fungsi hiperbolik", "Hyperbolic functions")

# What has to go without thinking in calculus, with the seconds a fluent student thinks at most.
# Short questions only: the numbers after a colon pick them.
basic("a_mulfact a_neg_add a_neg_sub a_neg_mul a_neg_div a_pow_neg a_sqrt", 4)
basic("a_order_neg a_fr_simp a_fr_mul", 6)
basic("a_fr_add a_fr_div a_fr_neg", 9)
basic("b_coef_pow b_like b_eq1 b_exp_prod b_exp_quot b_exp_pow b_exp_neg b_exp_negx b_exp_fr", 5)
basic("b_dist b_dist_neg b_eq2 b_exp_fr_eval b_exp_radx b_diffsq b_fac_ds", 7)
basic("b_dist_sub b_rad_simp b_foil b_sq b_fac_gcf b_fac_tri", 9)
basic("d_rad d_special_r d_axis:1,2 e_log_val e_ln e_inv", 5)
basic("d_ref d_tan_val", 8)
basic("t_pow:1 t_sincos:1,2 t_pick", 5)
basic("t_powfr:1,2 t_lin:1 t_trig4:1 p_anti:1", 9)
