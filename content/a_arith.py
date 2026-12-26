from dsl import *
from figs import *

strand("A", "Bilangan dan hitungan", "Numbers and arithmetic")

# ---------- bilangan bulat ----------
node("a_place", "Nilai tempat", "Place value", "", 0.3)
q(r"Pada bilangan $#n#$, berapa nilai angka $#d#$?", "d*100", {"d": "", "d*10": "", "d*1000": ""}, d="2..9", r=[1042, 2015, 5061, 8020, 1007, 3049, 6018, 4073, 9056], let={"n": "r + d*100"}, where="str(d) not in str(r)")
q(r"Berapa $#a# \times 100$?", "a*100", {"a*10": "", "a*1000": ""}, a="13..480")

node("a_compare", "Membandingkan dan mengurutkan bilangan", "Comparing whole numbers", "a_place", 0.4)
mc(r"Bilangan mana yang paling besar?", "$#a#$", ["$#b#$", "$#c#$", "$#d#$"], k="1..9", m="2..8", let={"a": "k*1000+m*100+10", "b": "k*1000+m*100-1", "c": "k*1000+90+m", "d": "k*100+99"})

node("a_round", "Membulatkan bilangan", "Rounding", "a_place", 0.7)
q(r"Bulatkan $#n#$ ke ratusan terdekat.", "r", {"r2": "", "r3": ""}, h="8..95", t=[12, 27, 38, 49, 51, 63, 74, 86], let={"n": "h*100+t", "r": "floor((n+50)/100)*100", "r2": "floor(n/10+Rational(1,2))*10", "r3": "h*200+100-r"})

node("a_add", "Penjumlahan bilangan bulat", "Adding whole numbers", "a_place", 0.4)
q(r"Hitung $#a# + #b#$", "a+b", {"a+b-10": ""}, a="36..289", b="16..95", where="a%10+b%10>9")

node("a_sub", "Pengurangan bilangan bulat", "Subtracting whole numbers", "a_add", 0.5)
q(r"Hitung $#a# - #b#$", "a-b", {"a-b+10": ""}, a="41..340", b="17..89", where="a-b>5 and 0<a%10<b%10")

node("a_mulfact", "Perkalian dasar 1 sampai 10", "Multiplication facts", "a_add", 0.6)
q(r"Hitung $#a# \times #b#$", "a*b", {"a*b+a": "", "a*b-b": "", "a+b": ""}, a="6..9", b="4..9", where="a!=b")

node("a_divfact", "Pembagian dasar", "Division facts", "a_mulfact", 0.8)
q(r"Hitung $#a*b# \div #b#$", "a", a="4..9", b="6..9")

node("a_mulmulti", "Perkalian bersusun", "Multi-digit multiplication", "a_mulfact a_add", 1.0)
q(r"Hitung $#a# \times #b#$", "a*b", a="12..69", b=[6, 7, 8, 12, 13, 14, 15, 21], where="a%10>1")

node("a_divlong", "Pembagian bersusun dan sisa", "Long division and remainders", "a_divfact a_sub a_mulmulti", 1.2)
q(r"Hitung $#a*b# \div #b#$", "a", {"10*a": ""}, a="13..125", b=[4, 6, 7, 8, 9, 12], where="a%10>0 and a*b<1000")
q(r"Berapa sisa pembagian $#n#$ oleh $#b#$?", "n - b*floor(n/b)", {"floor(n/b)": ""}, n="40..99", b=[6, 7, 8, 9], where="n%b!=0")

node("a_equals", "Arti tanda sama dengan", "What the equals sign means", "a_add", 0.8)
q(r"Isi titik-titik: $#a# + #b# = \ldots + #c#$", "a+b-c", {"a+b": "", "a+b+c": ""}, a="6..9", b="4..8", c="2..5", where="c!=b and c!=a")
mc(r"Seseorang menulis $#a# + #b# = #a+b# \times 2 = #2*(a+b)#$. Apakah penulisan ini benar?",
   r"Salah, karena $#a# + #b#$ tidak sama dengan $#2*(a+b)#$", [r"Benar, karena hasil akhirnya tepat", r"Benar, karena $=$ berarti langkah berikutnya", r"Salah, karena seharusnya $#a+b+2#$"], a="3..7", b="4..8")

node("a_props", "Sifat komutatif, asosiatif, dan distributif", "Commutative, associative, distributive", "a_mulfact a_add a_sub", 1.2)
mc(r"Mana yang sama dengan $#a# \times (#b# + #c#)$?", r"$#a# \times #b# + #a# \times #c#$", [r"$#a# \times #b# + #c#$", r"$#a# + #b# \times #c#$", r"$(#a# + #b#) \times (#a# + #c#)$"], a="3..9", b="3..9", c="2..9", where="b!=c and a*b+c!=a*(b+c) and len({a*(b+c),a*b+c,a+b*c,(a+b)*(a+c)})==4")
mc(r"Mana yang benar?", r"$#a# \times #b# = #b# \times #a#$", [r"$#a# - #b# = #b# - #a#$", r"$#a# \div #b# = #b# \div #a#$", r"$#a# - (#b# - #c#) = (#a# - #b#) - #c#$"], a="6..12", b="3..5", c="1..2")

node("a_order", "Urutan operasi hitung", "Order of operations", "a_mulfact a_divfact a_sub", 1.2)
q(r"Hitung $#a# + #b# \times #c#$", "a+b*c", {"(a+b)*c": ""}, a="3..9", b="3..6", c="4..8")
q(r"Hitung $#a*b*c# \div #b# \times #c#$", "a*c*c", {"a": ""}, a="2..5", b="3..6", c="2..4")
q(r"Hitung $#a# - (#b# - #c#)$", "a-b+c", {"a-b-c": ""}, a="15..20", b="7..10", c="2..5")

node("a_zero", "Nol dalam perkalian dan pembagian", "Zero in multiplication and division", "a_divfact", 1.1)
mc(r"Berapa $\dfrac{#a#}{0}$?", "Tidak terdefinisi", ["$0$", "$#a#$", "$1$"], a="2..20")
mc(r"Berapa $\dfrac{0}{#a#}$?", "$0$", ["Tidak terdefinisi", "$#a#$", "$1$"], a="2..20")

node("a_estimate", "Memperkirakan hasil hitungan", "Estimating results", "a_round a_mulmulti", 1.4)
mc(r"Tanpa menghitung persis, $#a# \times #b#$ paling dekat dengan bilangan mana?", "$#r#$", ["$#r/10#$", "$#r*10#$", "$#r*2#$"], a=[49, 51, 61, 79, 98, 102, 198, 302, 397], b=[19, 21, 39, 41, 52, 68], let={"r": "floor(a/10+Rational(1,2))*10*floor(b/10+Rational(1,2))*10"})

# ---------- faktor ----------
node("a_factors", "Faktor dan kelipatan", "Factors and multiples", "a_divfact", 1.2)
mc(r"Mana yang merupakan faktor dari $#n#$?", "$#a#$", ["$#n*2#$", "$#a+1#$", "$#n+a#$"], a="4..9", m=[5, 6, 7, 8, 9, 11], let={"n": "a*m"}, where="(a*m)%(a+1)!=0")

node("a_divis", "Ciri habis dibagi 2, 3, 5, 9, 10", "Divisibility tests", "a_factors", 1.4)
mc(r"Bilangan mana yang habis dibagi $3$?", "$#3*a#$", ["$#3*a+1#$", "$#3*a+2#$", "$#3*a-2#$"], a="41..330")
mc(r"Bilangan mana yang habis dibagi $9$?", "$#9*a#$", ["$#9*a+3#$", "$#9*a-3#$", "$#10*a+9#$"], a="14..99", where="a%9!=0")

node("a_prime", "Bilangan prima", "Prime numbers", "a_factors", 1.3)
mc(r"Mana yang merupakan bilangan prima?", "$#p#$", ["$#a#$", "$#b#$", "$1$"], p=[13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73], a=[21, 27, 33, 39, 63, 69], b=[49, 51, 57, 77, 87, 91])

node("a_primefac", "Faktorisasi prima", "Prime factorisation", "a_prime a_divlong", 1.6)
mc(r"Faktorisasi prima dari $#n#$ adalah", r"$2^{#a#} \times 3^{#b#} \times #c#$", [r"$2^{#b+2#} \times 3^{#a#} \times #c#$", r"$#2**a# \times #3**b*c#$", r"$2 \times 3 \times #c#$"], a=[2, 3, 4], b=[2, 3], c=[5, 7, 11, 13], let={"n": "2**a*3**b*c"}, where="a!=b and 2**a*3**b*c<1200")

node("a_gcf", "Faktor persekutuan terbesar (FPB)", "Greatest common factor", "a_factors", 1.5, "a_lcm")
q(r"Tentukan FPB dari $#a*g#$ dan $#b*g#$.", "g", {"a*b*g": "a_lcm"}, a="2..5", b="3..7", g="4..12", where="a<b and gcd(a,b)==1 and b*g<=70")

node("a_lcm", "Kelipatan persekutuan terkecil (KPK)", "Least common multiple", "a_factors", 1.5, "a_gcf")
q(r"Tentukan KPK dari $#a*g#$ dan $#b*g#$.", "a*b*g", {"g": "a_gcf", "a*b*g*g": ""}, a="2..4", b="3..7", g="2..6", where="a<b and gcd(a,b)==1 and a*b*g<=100")

# ---------- bilangan negatif ----------
node("a_neg_order", "Bilangan negatif pada garis bilangan", "Negative numbers on the number line", "a_compare", 1.3)
mc(r"Mana yang paling kecil?", "$-#c#$", ["$-#a#$", "$#c+a#$", "$0$"], a="1..6", c="7..40")
mc(r"Titik $P$ berada di bilangan berapa?", "$#a#$", ["$#a+1#$", "$#-a#$", "$#a-1#$"], fig=lambda p: numline(pts=[(p["a"], "P")], labels=False, step=1, lo=int(p["l"]), hi=int(p["l"]) + 10).replace("</svg>", "".join(f'<text x="{16 + (k - int(p["l"])) * 24.8:.1f}" y="46" text-anchor="middle">{k}</text>' for k in (0, 1)) + "</svg>"), a="-7..-1", l=[-8, -7, -6, -5], where="a>=l")

node("a_neg_add", "Menjumlahkan bilangan negatif", "Adding negative numbers", "a_neg_order a_sub", 1.6)
q(r"Hitung $-#a# + #b#$", "b-a", {"-(a+b)": "", "a-b": "", "a+b": ""}, a="8..17", b="3..9", where="a!=b and a>b")
q(r"Hitung $-#a# + (-#b#)$", "-a-b", {"b-a": "", "a+b": ""}, a="6..16", b="3..9", where="a!=b")

node("a_neg_sub", "Mengurangkan bilangan negatif", "Subtracting with negatives", "a_neg_add", 1.8)
q(r"Hitung $-#a# - #b#$", "-a-b", {"b-a": "a_neg_add", "a+b": "", "a-b": "a_neg_add"}, a="11..18", b="4..9")
q(r"Hitung $#a# - (-#b#)$", "a+b", {"a-b": "", "b-a": ""}, a="3..9", b="4..12", where="a!=b")

node("a_neg_mul", "Mengalikan bilangan negatif", "Multiplying negatives", "a_mulfact a_neg_order", 1.6)
q(r"Hitung $(-#a#) \times (-#b#)$", "a*b", {"-a*b": ""}, a="3..8", b="4..9")
q(r"Hitung $-#a# \times #b# \times (-1) \times (-#c#)$", "-a*b*c", {"a*b*c": ""}, a="2..4", b="3..5", c="2..3")

node("a_neg_div", "Membagi bilangan negatif", "Dividing negatives", "a_neg_mul a_divfact", 1.8)
q(r"Hitung $\dfrac{-#a*b#}{-#b#}$", "a", {"-a": ""}, a="3..9", b="4..8")
q(r"Hitung $#a*b# \div (-#b#)$", "-a", {"a": ""}, a="3..9", b="4..8")

node("a_order_neg", "Urutan operasi dengan bilangan negatif", "Order of operations with negatives", "a_order a_neg_sub a_neg_mul", 2.0)
q(r"Hitung $#a# - #b# \times (-#c#)$", "a+b*c", {"a-b*c": "a_neg_mul", "(a-b)*(-c)": "a_order"}, a="4..9", b="2..5", c="3..6", where="a!=b")
q(r"Hitung $-#a# - (#b# - #c#)$", "-a-b+c", {"-a-b-c": "", "-a+b-c": ""}, a="3..8", b="2..5", c="6..9")

# ---------- pecahan ----------
node("a_fr_mean", "Arti pecahan", "Meaning of a fraction", "a_divfact", 1.2)
q(r"Berapa bagian yang diwarnai? Tulis sebagai pecahan.", "Rational(n,d)", {"Rational(n,d-n)": "", "Rational(d-n,d)": ""}, fig=lambda p: frac_bar(int(p["n"]), int(p["d"])), n="1..7", d="3..9", where="n<d and 2*n!=d and gcd(n,d)==1")
mc(r"$\dfrac{#a#}{#b#}$ sama artinya dengan", r"$#a# \div #b#$", [r"$#b# \div #a#$", r"$#a# \times #b#$", r"$#b# - #a#$"], a="2..5", b="6..9")

node("a_fr_line", "Pecahan pada garis bilangan", "Fractions on the number line", "a_fr_mean", 1.5)
q(r"Titik $P$ berada di bilangan berapa? Tulis sebagai pecahan.", "Rational(n,d)", {"n": "a_fr_mean", "Rational(n,2*d)": ""}, fig=lambda p: numline(pts=[(float(p["n"]) / float(p["d"]), "P")], lo=0, hi=2, step=1 / float(p["d"]), labels=False).replace("</svg>", '<text x="16" y="46" text-anchor="middle">0</text><text x="140" y="46" text-anchor="middle">1</text><text x="264" y="46" text-anchor="middle">2</text></svg>'), n="1..11", d="2..6", where="gcd(n,d)==1 and n<2*d")

node("a_fr_equiv", "Pecahan senilai", "Equivalent fractions", "a_fr_mean a_mulfact", 1.4)
q(r"Isi titik-titik: $\dfrac{#a#}{#b#} = \dfrac{\ldots}{#b*k#}$", "a*k", {"a+b*k-b": ""}, a="2..5", b="3..7", k="3..6", where="a<b")

node("a_fr_simp", "Menyederhanakan pecahan", "Simplifying fractions", "a_fr_equiv a_gcf", 1.7)
q(r"Sederhanakan sampai paling sederhana: $\dfrac{#a*g#}{#b*g#}$", "Rational(a,b)", form="lowest", a="2..5", b="5..9", g=[4, 6, 7, 9], where="gcd(a,b)==1 and a<b")

node("a_fr_mixed", "Pecahan campuran dan pecahan biasa", "Mixed numbers and improper fractions", "a_fr_mean a_divlong", 1.6)
q(r"Ubah $#w#\tfrac{#a#}{#b#}$ menjadi pecahan biasa.", "w+Rational(a,b)", {"Rational(w*a,b)": "", "Rational(w+a,b)": ""}, w="2..5", a="1..5", b="3..8", where="gcd(a,b)==1 and a<b", form="fraction")

node("a_fr_comp", "Membandingkan pecahan", "Comparing fractions", "a_fr_equiv a_fr_line", 1.7)
mc(r"Mana yang paling besar?", r"$\dfrac{#a#}{#b#}$", [r"$\dfrac{#a#}{#b+2#}$", r"$\dfrac{#a-1#}{#b#}$", r"$\dfrac{1}{#b+4#}$"], a="2..7", b="4..11", where="a<b and b<=2*a")
mc(r"Mana yang lebih besar dari $\dfrac{1}{2}$?", r"$\dfrac{#a+1#}{#2*a+1#}$", [r"$\dfrac{#a#}{#2*a+1#}$", r"$\dfrac{#a#}{#2*a#}$", r"$\dfrac{#a-1#}{#2*a#}$"], a="3..12")

node("a_fr_int", "Bilangan bulat sebagai pecahan", "Whole numbers as fractions", "a_fr_mean", 1.5)
q(r"Isi titik-titik: $#a# = \dfrac{\ldots}{#b#}$", "a*b", {"a": ""}, a="2..6", b="3..8", where="a!=b")

node("a_fr_add1", "Menjumlah pecahan berpenyebut sama", "Adding fractions, same denominator", "a_fr_mean a_add", 1.5)
q(r"Hitung $\dfrac{#a#}{#d#} + \dfrac{#b#}{#d#}$", "Rational(a+b,d)", {"Rational(a+b,2*d)": ""}, a="1..5", b="1..5", d=[5, 7, 8, 9, 11], where="a!=b and a<d and b<d")

node("a_fr_add", "Menjumlah dan mengurangkan pecahan berbeda penyebut", "Adding and subtracting unlike fractions", "a_fr_add1 a_fr_equiv a_lcm", 2.0)
q(r"Hitung $\dfrac{1}{#a#} + \dfrac{1}{#b#}$", "Rational(1,a)+Rational(1,b)", {"Rational(2,a+b)": "", "Rational(1,a+b)": ""}, a="2..6", b="3..9", where="a<b")
q(r"Hitung $\dfrac{#p#}{#a#} - \dfrac{#q#}{#b#}$", "Rational(p,a)-Rational(q,b)", {"Rational(p-q,a*b)": "", "Rational(p-q,a-b)": ""}, p=[1, 3, 5, 7], a=[4, 6, 8, 9], q=[1, 2], b=[2, 3, 5, 6], where="gcd(p,a)==1 and gcd(q,b)==1 and p!=q and a>b and a*b<=45")

node("a_fr_addint", "Menjumlah pecahan dengan bilangan bulat", "Adding a fraction and an integer", "a_fr_int a_fr_add1 a_neg_add", 2.0)
q(r"Hitung $\dfrac{#a#}{#b#} - 1$", "Rational(a,b)-1", {"Rational(a-1,b)": "", "Rational(b-a,b)": "a_neg_add"}, a="1..7", b="2..9", where="a<b and gcd(a,b)==1", form="fraction")
q(r"Hitung $#n# + \dfrac{#a#}{#b#}$", "n+Rational(a,b)", {"Rational(n+a,b)": ""}, n="2..4", a="1..3", b="4..7", where="gcd(a,b)==1", form="fraction")

node("a_fr_mul", "Mengalikan pecahan", "Multiplying fractions", "a_fr_simp a_mulfact", 1.8)
q(r"Hitung $\dfrac{#a#}{#b#} \times \dfrac{#c#}{#d#}$", "Rational(a*c,b*d)", {"Rational(a*d,b*c)": "a_fr_div"}, a="2..5", b="3..7", c="2..5", d="3..7", where="a!=b and c!=d and gcd(a,b)==1 and gcd(c,d)==1")
q(r"Hitung $#n# \times \dfrac{#a#}{#b#}$", "n*Rational(a,b)", {"Rational(n*a,n*b)": "a_fr_int"}, n="3..6", a="2..4", b="5..9", where="gcd(a,b)==1")

node("a_fr_of", "Pecahan dari suatu jumlah", "Fraction of a quantity", "a_fr_mul", 1.8)
q(r"Dari $#b*k#$ siswa, $\dfrac{#a#}{#b#}$ naik motor. Berapa siswa yang naik motor?", "a*k", {"k": "", "b*k-a*k": ""}, a="2..5", b="3..8", k="4..9", where="a<b and gcd(a,b)==1")

node("a_fr_div", "Membagi pecahan", "Dividing fractions", "a_fr_mul", 2.0, "a_fr_mul")
q(r"Hitung $\dfrac{#a#}{#b#} \div \dfrac{#c#}{#d#}$", "Rational(a*d,b*c)", {"Rational(a*c,b*d)": "", "Rational(b*c,a*d)": ""}, a="2..5", b="3..7", c="2..5", d="3..7", where="a!=b and c!=d and gcd(a,b)==1 and gcd(c,d)==1")
q(r"Hitung $#n# \div \dfrac{1}{#b#}$", "n*b", {"Rational(n,b)": ""}, n="2..7", b="3..6")

node("a_fr_complex", "Pecahan bertingkat", "Complex fractions", "a_fr_div a_fr_add a_fr_addint", 2.4)
q(r"Hitung $\dfrac{\frac{#a#}{#b#}}{#c#}$", "Rational(a,b*c)", {"Rational(a*c,b)": ""}, a="2..5", b="3..7", c="2..4", where="gcd(a,b)==1 and gcd(a,c)==1")
q(r"Hitung $\dfrac{1 + \frac{#c#}{#a#}}{1 - \frac{#c#}{#a#}}$", "Rational(a+c,a-c)", {"-1": "", "1": "", "Rational(a-c,a+c)": "a_fr_div"}, a="3..12", c="1..4", where="c<a and gcd(a,c)==1")

node("a_fr_sign", "Letak tanda negatif pada pecahan", "Where the minus sign goes in a fraction", "a_neg_div a_fr_mean", 2.0)
mc(r"Mana yang TIDAK sama dengan $-\dfrac{#a#}{#b#}$?", r"$\dfrac{-#a#}{-#b#}$", [r"$\dfrac{-#a#}{#b#}$", r"$\dfrac{#a#}{-#b#}$", r"$-#a# \div #b#$"], a="2..5", b="6..9")

node("a_fr_neg", "Hitungan pecahan negatif", "Arithmetic with negative fractions", "a_fr_add a_fr_mul a_neg_sub a_neg_mul a_fr_sign", 2.3)
q(r"Hitung $-\dfrac{1}{#a#} - \dfrac{1}{#b#}$", "-Rational(1,a)-Rational(1,b)", {"-Rational(1,a)+Rational(1,b)": "a_neg_sub", "-Rational(2,a+b)": "a_fr_add"}, a="2..6", b="3..9", where="a<b")
q(r"Hitung $\left(-\dfrac{#a#}{#b#}\right) \times #b*k#$", "-a*k", {"a*k": "a_neg_mul"}, a="2..5", b="3..7", k="2..4", where="gcd(a,b)==1")

# ---------- desimal, persen ----------
node("a_dec_place", "Nilai tempat dan urutan desimal", "Decimal place value and order", "a_place a_fr_mean", 1.4)
mc(r"Mana yang paling besar?", "$#d:u+a/10#$", ["$#d:u+(a-1)/10+c/100#$", "$#d:u+(a*10-5)/1000#$", "$#d:u+(a-1)/10+89/1000#$"], a="4..9", u="0..4", c=[6, 7])

node("a_dec_add", "Menjumlah dan mengurangkan desimal", "Adding and subtracting decimals", "a_dec_place a_sub", 1.6)
q(r"Hitung $#d:a/10# + #d:b/100#$", "Rational(a,10)+Rational(b,100)", {"Rational(a+b,100)": "", "Rational(a+b,10)": ""}, a=[4, 7, 9, 12, 14, 16, 25, 32], b=[15, 28, 35, 48, 56, 125])
q(r"Hitung $#n# - #d:a/100#$", "n-Rational(a,100)", {"n+1-Rational(a,100)": "a_sub"}, n="2..6", a=[15, 24, 35, 48, 62, 107, 162])

node("a_dec_mul", "Mengalikan desimal", "Multiplying decimals", "a_dec_place a_mulmulti", 1.8)
q(r"Hitung $#d:a/10# \times #d:b/10#$", "Rational(a*b,100)", {"Rational(a*b,10)": "", "a*b": ""}, a=[2, 3, 4, 5, 6, 11, 12], b=[3, 4, 6, 7, 8, 9])

node("a_dec_div", "Membagi desimal", "Dividing decimals", "a_dec_mul a_divlong", 2.0)
q(r"Hitung $#d:a*b/10# \div #d:b/10#$", "a", {"Rational(a,10)": "", "a*10": ""}, a=[6, 8, 12, 15], b=[2, 3, 4, 5])
q(r"Hitung $#n# \div #d:1/k#$", "n*k", {"Rational(n,k)": ""}, n="3..8", k=[2, 4, 5, 10])

node("a_dec_fr", "Mengubah desimal dan pecahan", "Converting decimals and fractions", "a_dec_place a_fr_simp a_divlong", 1.9)
q(r"Ubah $#d:a/b#$ menjadi pecahan paling sederhana.", "Rational(a,b)", form="lowest", a=[1, 2, 3, 4, 7, 9, 11, 13], b=[4, 5, 8, 20, 25, 50], where="gcd(a,b)==1 and a<b")
q(r"Ubah $\dfrac{#a#}{#b#}$ menjadi desimal.", "Rational(a,b)", {"Rational(a,10)+Rational(b,100)": "", "Rational(b,a)": ""}, form="decimal", a=[1, 2, 3, 4, 7, 9, 11, 13], b=[4, 5, 8, 20, 25, 50], where="gcd(a,b)==1 and a<b")

node("a_pct", "Persen, desimal, dan pecahan", "Percent, decimal, fraction", "a_dec_fr", 1.9)
q(r"Tulis $#p#\%$ sebagai desimal.", "Rational(p,100)", {"Rational(p,10)": "", "p": ""}, form="decimal", p=[2, 3, 4, 5, 6, 7, 8, 9, 12, 15, 18, 24, 35, 45, 60, 72, 80, 110, 125, 150, 175, 250])

node("a_pct_of", "Menghitung persen dari suatu nilai", "Percent of a quantity", "a_pct a_fr_of a_dec_mul", 2.0)
q(r"Berapa $#p#\%$ dari $#n#$?", "Rational(p*n,100)", {"Rational(n,p)": "", "n-p": ""}, p=[5, 10, 15, 20, 25, 30, 40, 60, 75], n=[40, 60, 80, 120, 200, 300], where="p*n%100==0")

node("a_pct_change", "Kenaikan dan penurunan persen", "Percent change", "a_pct_of", 2.3)
q(r"Harga $#n#$ ribu rupiah naik $#p#\%$. Berapa harga barunya (dalam ribu rupiah)?", "n+Rational(p*n,100)", {"n+p": "a_pct_of", "Rational(p*n,100)": ""}, p=[5, 10, 15, 20, 25, 30], n=[40, 60, 80, 120, 140, 200, 300], where="p*n%100==0")
q(r"Nilai naik dari $#a#$ menjadi $#a+d#$. Berapa persen kenaikannya?", "Rational(100*d,a)", {"d": "", "Rational(100*(a+d),a)": ""}, a=[20, 25, 40, 50, 80, 200], d=[5, 10, 20, 30, 40], where="100*d%a==0")

node("a_pct_rev", "Mencari nilai awal dari persen", "Finding the original value", "a_pct_change a_dec_div", 2.6)
q(r"Setelah diskon $#p#\%$, harga baju menjadi $#n*(100-p)/100#$ ribu rupiah. Berapa harga awalnya (dalam ribu rupiah)?", "n", {"n*(100-p)*(100+p)/10000": ""}, p=[10, 20, 25, 40, 50], n=[40, 60, 80, 100, 120, 160, 200], where="n*(100-p)%100==0")

# ---------- rasio, satuan ----------
node("a_ratio", "Rasio", "Ratio", "a_fr_simp", 1.8)
q(r"Uang $#(a+b)*k#$ ribu rupiah dibagi untuk Ani dan Budi dengan perbandingan $#a#:#b#$. Berapa bagian Ani (dalam ribu rupiah)?", "a*k", {"Rational((a+b)*k,a)": "", "b*k": ""}, a="2..5", b="3..7", k="5..12", where="gcd(a,b)==1")

node("a_proportion", "Perbandingan senilai", "Direct proportion", "a_ratio a_fr_equiv a_divfact", 2.0)
q(r"Jika $\dfrac{x}{#a#} = \dfrac{#c#}{#d#}$, berapa $x$?", "Rational(a*c,d)", {"Rational(a*d,c)": "", "a*c*d": ""}, a=[6, 8, 9, 12], c=[5, 7, 2], d=[3, 4], where="(a*c)%d==0")

node("a_rate", "Laju satuan dan kecepatan", "Unit rate and speed", "a_proportion", 2.1)
q(r"Mobil menempuh $#v*t#$ km dalam $#t#$ jam dengan kecepatan tetap. Berapa km yang ditempuh dalam $#s#$ jam?", "v*s", {"v": "", "v*t*s": "", "v*t+s-t": "a_proportion"}, v=[40, 45, 50, 60, 70, 80], t=[2, 3, 4], s=[3, 5, 6, 7], where="s!=t")

node("a_units", "Mengubah satuan panjang, waktu, dan massa", "Converting units", "a_dec_mul a_rate", 2.2)
q(r"Ubah $#n#$ menit menjadi jam.", "Rational(n,60)", {"Rational(n,100)": "", "n*60": ""}, n=[15, 24, 36, 40, 45, 50, 75, 80, 90, 100, 150, 210])
q(r"Ubah $#v#$ km/jam menjadi m/detik.", "Rational(v*1000,3600)", {"Rational(v*3600,1000)": "", "Rational(v*1000,60)": ""}, v=[18, 36, 54, 72, 90, 108, 126, 144])

node("a_units2", "Mengubah satuan luas dan volume", "Converting area and volume units", "a_units a_pow", 2.5)
q(r"$#n#\ \text{m}^2$ sama dengan berapa $\text{cm}^2$?", "n*10000", {"n*100": ""}, n="2..30")
q(r"$#n#$ liter sama dengan berapa $\text{cm}^3$?", "n*1000", {"n*100": "", "n*10": ""}, n="2..30")

# ---------- pangkat, akar, nilai mutlak ----------
node("a_pow", "Arti pangkat", "Meaning of powers", "a_mulmulti", 1.4)
q(r"Hitung $#a#^{#n#}$", "a**n", {"a*n": ""}, a="2..10", n="2..5", where="a**n!=a*n and (a**n<=130 or a==10 and n<5)")

node("a_pow_neg", "Pangkat bilangan negatif", "Powers of negative numbers", "a_pow a_neg_mul", 2.0)
q(r"Hitung $-#a#^2$", "-a**2", {"a**2": "", "-2*a": "a_pow"}, a="2..12")
q(r"Hitung $(-#a#)^{#n#}$", "(-a)**n", {"-(-a)**n": "a_neg_mul", "-a*n": "a_pow"}, a="2..6", n="2..4")

node("a_pow_frac", "Pangkat pecahan sebagai bilangan pokok", "Powers of fractions", "a_pow a_fr_mul", 2.0)
q(r"Hitung $\left(\dfrac{#a#}{#b#}\right)^{#n#}$", "Rational(a,b)**n", {"Rational(a**n,b)": "", "Rational(a*n,b*n)": "a_pow"}, a="1..5", b="2..7", n="2..3", where="gcd(a,b)==1 and a<b")

node("a_sqrt", "Akar kuadrat sempurna", "Perfect square roots", "a_pow", 1.7)
q(r"Hitung $\sqrt{#a*a#}$", "a", {"Rational(a*a,2)": ""}, a="3..15")
q(r"Hitung $(\sqrt{#a#})^2$", "a", {"a**2": "", "sqrt(a)": ""}, a="2..30", where="a**0.5%1!=0")

node("a_sqrt_est", "Memperkirakan nilai akar", "Estimating roots", "a_sqrt a_compare", 2.0)
mc(r"$\sqrt{#n#}$ terletak di antara", "$#a#$ dan $#a+1#$", ["$#a-1#$ dan $#a#$", "$#a+1#$ dan $#a+2#$", r"$#floor(n/2)-1#$ dan $#floor(n/2)#$"], n="12..140", let={"a": "floor(sqrt(n))"}, where="n**0.5%1!=0")

node("a_cbrt", "Akar pangkat tiga", "Cube roots", "a_sqrt a_pow_neg", 2.1)
q(r"Hitung $\sqrt[3]{#a**3#}$", "a", {"Rational(a**3,3)": ""}, a=[1, 2, 3, 4, 5, 6, 8, 10])
q(r"Hitung $\sqrt[3]{-#a**3#}$", "-a", {"a": "a_pow_neg", "-Rational(a**3,3)": ""}, a=[1, 2, 3, 4, 5, 6, 8, 10])

node("a_sci", "Pangkat sepuluh dan notasi ilmiah", "Powers of ten and scientific notation", "a_pow a_dec_place", 2.1)
q(r"Tulis $#d:a/10# \times 10^{#n#}$ sebagai bilangan biasa.", "a*10**(n-1)", {"a*10**n": ""}, a=[12, 18, 27, 32, 45, 56, 64, 71, 83, 95], n="3..5")
q(r"Isi pangkatnya: $#d:a/10**n# = #a# \times 10^{\ldots}$", "-n", {"n": "", "-n+1": "a_dec_place"}, a="2..9", n="2..5")

node("a_abs", "Nilai mutlak suatu bilangan", "Absolute value of a number", "a_neg_sub", 1.8)
q(r"Hitung $|#a# - #b#|$", "b-a", {"a-b": ""}, a="2..5", b="8..14")
q(r"Hitung $-|-#a#|$", "-a", {"a": ""}, a="2..40")

node("a_realset", "Bilangan rasional dan irasional", "Rational and irrational numbers", "a_sqrt a_dec_fr", 2.4)
mc(r"Mana yang merupakan bilangan irasional?", r"$\sqrt{#p#}$", [r"$\sqrt{#a*a#}$", r"$\dfrac{#a#}{7}$", r"$0{,}333\ldots$"], p="2..20", a=[3, 4, 5, 6, 8, 9], where="p**0.5%1!=0")
