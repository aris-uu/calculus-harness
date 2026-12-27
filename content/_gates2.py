"""Not built: a plan for later topics, from when they followed a syllabus. gate() no longer takes req, week or course, and "conics" and "vectors" exist by now (gates.py)."""
from dsl import gate


def g(id, title, en, req, week):
    gate(id, title, en, req, week=week, course="MA1201")


g("parts", "Integral parsial", "Integration by parts", "i_sub x_exp_int", 1)
g("trigint", "Integral trigonometri", "Trigonometric integrals", "i_sub d_double d_pyid", 1)
g("ratsub", "Substitusi yang merasionalkan", "Rationalising substitutions", "i_sub_def x_invtrig_int b_q_csq", 2)
g("ratint", "Integral fungsi rasional", "Integration of rational functions", "f_pf x_ln_int x_invtrig_int b_pdiv", 2)
g("lhop", "Bentuk tak tentu", "Indeterminate forms", "l_atinf t_quot x_powtower", 3)
g("improper", "Integral tak wajar", "Improper integrals", "i_ftc2 l_atinf l_infinite", 3)
g("seqs", "Barisan tak hingga", "Infinite sequences", "f_seq l_atinf", 4)
g("series", "Deret tak hingga dan uji kekonvergenan", "Infinite series and convergence tests", "f_geo_inf f_sigma n_imp_inf", 4)
g("altser", "Deret berganti tanda", "Alternating series", "o_ratio", 5)
g("power", "Deret pangkat", "Power series", "o_ratio b_abs_ineq", 5)
g("taylor", "Deret Taylor dan Maclaurin", "Taylor and Maclaurin series", "o_power f_fact t_high", 6)
g("conics", "Irisan kerucut", "Conic sections", "f_ellipse f_parabola f_hyper f_conic", 6)
g("param", "Kurva parametrik", "Parametric curves", "f_param t_chain i_arclen", 7)
g("vectors", "Vektor, hasil kali titik dan silang", "Vectors, dot and cross products", "f_vec f_dot f_det", 7)
g("vecfun", "Fungsi bernilai vektor dan gerak", "Vector-valued functions and motion", "p_vec t_motion", 8)
g("lines3d", "Garis dan permukaan di ruang", "Lines and surfaces in space", "p_cross f_conic", 8)
g("partial", "Fungsi dua peubah dan turunan parsial", "Functions of two variables, partial derivatives", "t_chain_mix c_fn_eval", 10)
g("limn", "Limit dan kekontinuan dua peubah", "Limits and continuity in two variables", "l_factor f_polar", 11)
g("gradient", "Turunan berarah, gradien, dan aturan rantai", "Directional derivatives, gradient, chain rule", "r_partial p_dot", 11)
g("tangentpl", "Bidang singgung dan hampiran", "Tangent planes and approximation", "r_partial t_linapprox p_plane", 12)
g("extrema2", "Maksimum dan minimum dua peubah", "Maxima and minima in two variables", "r_partial p_second b_sys", 12)
g("lagrange", "Metode Lagrange", "Lagrange multipliers", "r_gradient b_sys_non", 12)
g("dblint", "Integral lipat dua", "Double integrals", "i_ftc2 i_area r_partial", 13)
g("polarint", "Integral lipat dua dalam koordinat polar", "Double integrals in polar coordinates", "f_polar s_iter", 14)
g("dblapp", "Penerapan integral lipat dua", "Applications of double integrals", "s_region i_mass2", 14)
g("ode2", "Persamaan diferensial linear orde dua", "Second-order linear differential equations", "f_cx_root x_ode1 b_q_form", 15)
g("ode2app", "Penerapan persamaan diferensial orde dua", "Applications of second-order equations", "y_char d_amp", 16)
