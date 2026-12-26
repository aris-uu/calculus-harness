from dsl import *
from figs import *
import math

strand("E", "Eksponen dan logaritma", "Exponentials and logarithms")

node("e_exp", "Menghitung fungsi eksponen", "Evaluating exponential functions", "c_fn_eval b_exp_neg", 3.5)
q(r"Jika $f(x) = #a# \cdot #b#^x$, berapa $f(#n#)$?", "a*b**n", {"(a*b)**n": "b_coef_pow", "a*b*n": "a_pow"}, a="2..5", b="2..3", n="2..4", where="a!=b")
q(r"Jika $f(x) = #b#^x$, berapa $f(-2)$?", "Rational(1,b*b)", {"-b*b": "b_exp_neg", "-2*b": ""}, b="2..12")

node("e_lin_exp", "Membedakan pertumbuhan linear dan eksponensial", "Linear versus exponential growth", "e_exp c_slope_mean", 3.7)
mc(r"Nilai $y$ untuk $x = 0, 1, 2, 3$ adalah $#a#, #a*r#, #a*r*r#, #a*r**3#$. Hubungannya", "eksponensial, dikali $#r#$ setiap langkah", ["linear, ditambah $#a*r-a#$ setiap langkah", "kuadrat", "bukan salah satu dari ini"], a="2..5", r="2..4")
mc(r"Mana yang merupakan fungsi eksponen?", "$y = #a#^x$", ["$y = x^{#a#}$", "$y = #a#x$", r"$y = \sqrt[#a#]{x}$"], a="3..12")

node("e_exp_g", "Grafik fungsi eksponen", "Graphs of exponentials", "e_exp c_transf c_ha", 4.5)
mc(r"Grafik ini adalah grafik", "$#s:r[0]#$", ["$#s:r[1]#$", "$#s:r[2]#$", "$#s:r[3]#$"], fig=lambda p: plot([p["r"][4]]), r=[
    ("y = 2^x", "y = 2^{-x}", "y = x^2", "y = -2^x", lambda x: 2 ** x), ("y = 2^{-x}", "y = 2^x", "y = x^2", "y = -2^x", lambda x: 2 ** -x),
    ("y = 3^x", "y = 3^{-x}", "y = x^3", "y = -3^x", lambda x: 3 ** x), ("y = -2^x", "y = 2^x", "y = 2^{-x}", "y = -x^2", lambda x: -2 ** x)])
q(r"Asimtot datar $y = 2^x - #a#$ adalah $y$ sama dengan berapa?", "-a", {"0": "c_sh_v", "a": "", "1-a": ""}, labels=["$y =$"], a="1..25")

node("e_e", "Bilangan e", "The number e", "e_exp a_realset", 3.8)
mc(r"Bilangan $e$ adalah", r"konstanta yang nilainya sekitar $2{,}718$", ["variabel yang nilainya bisa berubah", r"singkatan dari eksponen", r"sama dengan $10$"])
q(r"Sederhanakan $e^{#a*x#} \cdot e^{#b*x#}$", "exp((a+b)*x)", {"exp(a*b*x)": "b_exp_prod", "2*exp((a+b)*x)": "", "exp(a*x)+exp(b*x)": ""}, a="1..6", b="2..7", where="a*b!=a+b and a!=b")
q(r"Sederhanakan $(e^{x})^{#a#}$", "exp(a*x)", {"exp(x+a)": "b_exp_pow", "exp(x**a)": "b_exp_pow"}, a="2..25")

node("e_growth", "Model pertumbuhan dan peluruhan", "Growth and decay models", "e_lin_exp a_pct_change", 4.0)
mc(r"Populasi $#P#$ bertambah $#r#\%$ setiap tahun. Populasi setelah $t$ tahun adalah", r"$#P# \cdot #d:(100+r)/100#^t$", [r"$#P# \cdot #d:r/100#^t$", r"$#P# + #P*r/100#t$", r"$#P# \cdot #r#^t$"], P=[500, 800, 2000], r=[5, 10, 20, 25])
q(r"Suatu zat meluruh menjadi setengahnya setiap $#h#$ hari. Dari $#a*2**n#$ gram, berapa gram tersisa setelah $#h*n#$ hari?", "a", {"a*2**(n-1)": "", "0": "a_proportion"}, h=[3, 5, 8], n="2..4", a=[5, 7, 10])

node("e_comp", "Bunga majemuk", "Compound interest", "e_growth", 4.2)
q(r"Tabungan $#P#$ ribu rupiah berbunga majemuk $#r#\%$ per tahun. Berapa saldonya setelah $2$ tahun (dalam ribu rupiah)?", "P*(1+Rational(r,100))**2", {"P+2*Rational(P*r,100)": "a_pct_change", "P+Rational(P*r,100)": ""}, P=[100, 200, 500, 1000, 2000], r=[5, 10, 20, 30, 40, 50], where="r%10==0 or P>=1000")

# ---------- logaritma ----------
node("e_log", "Arti logaritma", "Meaning of a logarithm", "e_exp c_inv", 4.0)
mc(r"$\log_{#b#} #b**n# = #n#$ artinya", "$#b#^{#n#} = #b**n#$", ["$#n#^{#b#} = #b**n#$", "$#b# \\cdot #n# = #b**n#$", "$#b**n#^{#n#} = #b#$"], b=[2, 3, 4, 5, 6, 10], n=[2, 3, 4], where="b!=n and b**n!=n**b")
q(r"Selesaikan $\log_{#b#} x = #n#$", "b**n", {"b*n": "", "n**b": ""}, labels=["$x =$"], b=[2, 3, 4, 5, 6, 7, 10], n=[2, 3, 4], where="b!=n and b*n!=b**n and b**n!=n**b")

node("e_log_val", "Menghitung nilai logaritma", "Evaluating logarithms", "e_log b_exp_fr_eval", 4.1)
q(r"Hitung $\log_{#b#} #b**n#$", "n", {"Rational(b**n,b)": "", "b**(n-1)": ""}, b=[2, 3, 5, 10], n=[2, 3, 4, 5], where="b**n<2000 and b**(n-1)!=n")
q(r"Hitung $\log_{#b#} \dfrac{1}{#b**n#}$", "-n", {"Rational(1,n)": "b_exp_neg", "n": "b_exp_neg"}, b=[2, 3, 4, 5, 10], n=[2, 3, 4])
q(r"Hitung $\log_{#b#} 1$", "0", {"1": "b_exp_zero", "b": ""}, b="2..25")

node("e_ln", "Logaritma natural", "Natural logarithm", "e_log e_e", 4.1)
q(r"Hitung $\ln e^{#n#}$", "n", {"exp(n)": "", "n*E": ""}, n="2..25")
mc(r"$\ln #s:v#$ sama dengan", r"$\log_e #s:v#$", [r"$\log_{10} #s:v#$", r"$\dfrac{1}{e^{#s:v#}}$", r"$e \cdot #s:v#$"], v=["x", "t", "2", "3", "5", "7"])

node("e_inv", "ln dan e saling membatalkan", "ln and e undo each other", "e_ln c_comp_f", 4.2)
q(r"Sederhanakan $e^{\ln #a#}$", "a", {"exp(a)": "", "log(a)": ""}, a="2..20")
q(r"Sederhanakan $e^{#a#\ln x}$ untuk $x > 0$.", "x**a", {"a*x": "e_log_pow", "x+a": ""}, a="2..12", pos=True)

node("e_log_prod", "Logaritma hasil kali dan hasil bagi", "Log of a product and a quotient", "e_log_val b_exp_quot", 4.2)
mc(r"$\ln #a# + \ln #b#$ sama dengan", r"$\ln #a*b#$", [r"$\ln #a+b#$", r"$\ln #a# \cdot \ln #b#$", r"$\ln #a#^{#b#}$"], a="2..5", b="3..8", where="a!=b")
mc(r"$\ln #a*b# - \ln #b#$ sama dengan", r"$\ln #a#$", [r"$\ln #a*b-b#$", r"$\dfrac{\ln #a*b#}{\ln #b#}$", "$#a#$"], a="3..7", b="2..6", where="a*b-b!=a and a!=b")

node("e_log_pow", "Logaritma pangkat", "Log of a power", "e_log_val b_exp_pow", 4.2)
mc(r"$\ln x^{#n#}$ untuk $x > 0$ sama dengan", r"$#n#\ln x$", [r"$(\ln x)^{#n#}$", r"$\ln #n#x$", r"$\ln x + #n#$"], n="2..12")
mc(r"$\ln #s:r[0]#$ untuk $x > 0$ sama dengan", r"$\dfrac{1}{#r[1]#}\ln x$", [r"$#s:r[2]#$", r"$\ln \dfrac{x}{#r[1]#}$", r"$#r[1]#\ln x$"], r=[("\\sqrt{x}", 2, "\\sqrt{\\ln x}"), ("\\sqrt[3]{x}", 3, "\\sqrt[3]{\\ln x}"), ("\\sqrt[4]{x}", 4, "\\sqrt[4]{\\ln x}"), ("\\sqrt[5]{x}", 5, "\\sqrt[5]{\\ln x}")])

node("e_log_not", "Logaritma tidak bisa dibagi ke penjumlahan", "Logs do not split over sums", "e_log_prod c_fn_notmul", 4.3)
mc(r"Mana yang benar tentang $\ln(x + #a#)$?", "Tidak bisa dipecah", [r"Sama dengan $\ln x + \ln #a#$", r"Sama dengan $\ln x \cdot \ln #a#$", r"Sama dengan $\ln x + #a#$"], a="2..25")

node("e_log_exp", "Menguraikan dan menggabungkan logaritma", "Expanding and condensing logs", "e_log_prod e_log_pow b_exp_radx", 4.5)
mc(r"$\ln \dfrac{x^{#a#}}{y}$ untuk $x, y > 0$ sama dengan", r"$#a#\ln x - \ln y$", [r"$\dfrac{#a#\ln x}{\ln y}$", r"$#a#(\ln x - \ln y)$", r"$#a#\ln x + \ln y$"], a="2..12")
mc(r"$2\ln x + \ln #a#$ untuk $x > 0$ sama dengan", r"$\ln #a#x^2$", [r"$\ln (#a#x)^2$", r"$\ln(x^2 + #a#)$", r"$2\ln #a#x$"], a="2..25")

node("e_base", "Mengubah bilangan pokok logaritma", "Change of base", "e_log_pow e_ln b_formula", 4.5)
mc(r"$\log_{#a#} #b#$ sama dengan", r"$\dfrac{\ln #b#}{\ln #a#}$", [r"$\dfrac{\ln #a#}{\ln #b#}$", r"$\ln \dfrac{#b#}{#a#}$", r"$\ln #b# \cdot \ln #a#$"], a="2..5", b="6..11")
mc(r"$#a#^x$ sama dengan", r"$e^{x\ln #a#}$", [r"$e^{#a#x}$", r"$e^{x + \ln #a#}$", r"$x e^{\ln #a#}$"], a="2..12")

node("e_eq_same", "Persamaan eksponen dengan bilangan pokok sama", "Exponential equations, same base", "b_exp_pow b_exp_neg b_eq_paren", 3.7)
q(r"Selesaikan $#b#^{x + #a#} = #b**n#$", "n-a", {"n+a": "b_eq1", "b**(n-1)-a": ""}, labels=["$x =$"], b=[2, 3, 5], a="1..6", n="2..4", where="b**(n-1)!=n")
q(r"Selesaikan $#b*b#^x = #b#^{x + #a#}$", "a", {"Rational(a,b*b-1)": ""}, labels=["$x =$"], a="2..15", b=[2, 3, 5])

node("e_eq_exp", "Persamaan eksponen dengan logaritma", "Exponential equations with logs", "e_inv e_eq_same", 4.4)
q(r"Selesaikan $e^{#a#x} = #b#$", "log(b)/a", {"Rational(b,a)": "", "log(Rational(b,a))": "e_log_not"}, labels=["$x =$"], a="2..5", b=[3, 5, 7, 11])
q(r"Selesaikan $#a#e^{x} = #a*b#$", "log(b)", {"b": "", "b/E": ""}, labels=["$x =$"], a="2..5", b=[3, 5, 7, 11])

node("e_eq_log", "Persamaan logaritma", "Logarithmic equations", "e_inv e_log_exp b_q_fac", 4.6)
q(r"Selesaikan $\ln(x - #a#) = 0$", "a+1", {"a": "b_exp_zero"}, labels=["$x =$"], a="1..15")
q(r"Selesaikan $\log_{#r[0]#} x + \log_{#r[0]#} (x - #r[2]#) = #r[3]#$. Berapa $x$ yang memenuhi?", "r[1]*1", {"r[2]*1-r[1]": "e_dom", "Rational(r[0]**r[3]+r[2],2)": "e_log_not"}, labels=["$x =$"], r=[(2, 4, 2, 3), (2, 4, 3, 2), (2, 8, 6, 4), (2, 8, 7, 3), (3, 9, 6, 3), (3, 9, 8, 2), (6, 3, 1, 1), (6, 9, 5, 2), (10, 5, 3, 1)])

node("e_dom", "Daerah asal logaritma", "Domain of a logarithm", "e_log c_dom_rt", 4.2)
mc(r"Daerah asal $f(x) = \ln(x - #a#)$ adalah", "$x > #a#$", [r"$x \geq #a#$", r"$x \neq #a#$", "$x > 0$"], a="1..25")

node("e_log_g", "Grafik logaritma", "Graph of a logarithm", "e_exp_g c_inv_g e_dom", 4.7)
mc(r"Mana grafik $y = \ln x$?", lambda p: plot([lambda x: math.log(x)], w=150), [lambda p: plot([lambda x: math.exp(x)], w=150), lambda p: plot([lambda x: -math.log(x)], w=150), lambda p: plot([lambda x: math.log(-x)], w=150)])

node("e_app", "Mencari waktu dalam model eksponen", "Solving for time in exponential models", "e_eq_exp e_growth", 4.7)
q(r"Populasi $P(t) = #a#e^{#d:k/100#t}$. Kapan populasinya menjadi dua kali semula? Tulis dengan $\ln$.", "100*log(2)/k", {"Rational(200,k)": "", "log(2)*k/100": "b_eq1"}, labels=["$t =$"], a=[100, 200, 500, 1000], k=[1, 2, 4, 5, 10, 20])
