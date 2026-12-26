"""SVG figures. Colours come from CSS classes so figures follow the theme."""
import math


def _n(v):
    s = f"{float(v):.1f}"
    return s[:-2] if s.endswith(".0") else s


def plot(fns, xr=(-5, 5), yr=(-5, 5), pts=(), w=240, ticks=1, xl=None, pi=False, vlines=(), hlines=()):
    """fns: list of f or (f, lo, hi). pts: (x, y, filled[, label]). pi: x axis in units of pi/2."""
    x0, x1 = map(float, xr); y0, y1 = map(float, yr)
    h = w if not pi else int(w * .62)
    m = 12
    X = lambda v: m + (float(v) - x0) / (x1 - x0) * (w - 2 * m)
    Y = lambda v: h - m - (float(v) - y0) / (y1 - y0) * (h - 2 * m)
    o = [f'<svg class="fig" viewBox="0 0 {w} {h}" role="img">']
    sx = math.pi / 2 if pi else ticks
    k = math.ceil(x0 / sx - 1e-9)
    while k * sx <= x1 + 1e-9:
        o.append(f'<path class="g" d="M{_n(X(k*sx))} {m}V{h-m}"/>'); k += 1
    k = math.ceil(y0 / ticks - 1e-9)
    while k * ticks <= y1 + 1e-9:
        o.append(f'<path class="g" d="M{m} {_n(Y(k*ticks))}H{w-m}"/>'); k += 1
    ax, ay = Y(min(max(0, y0), y1)), X(min(max(0, x0), x1))
    o.append(f'<path class="ax" d="M{m} {_n(ax)}H{w-m}M{_n(ay)} {m}V{h-m}"/>')
    k = math.ceil(x0 / sx - 1e-9)
    while k * sx <= x1 + 1e-9:
        lab = None
        if pi:
            lab = {0: None, 1: "π/2", 2: "π", 3: "3π/2", 4: "2π", -1: "−π/2", -2: "−π", 6: "3π", 8: "4π"}.get(k)
        elif k and (abs(k) == 1 and w >= 200 or k % 2 == 0 and x1 - x0 <= 14 * ticks or k % 4 == 0):
            lab = str(int(k * sx)).replace("-", "−")
        if lab:
            o.append(f'<text x="{_n(X(k*sx))}" y="{_n(min(ax+11, h-1))}" text-anchor="middle">{lab}</text>')
        k += 1
    k = math.ceil(y0 / ticks - 1e-9)
    while k * ticks <= y1 + 1e-9:
        if k and (abs(k) == 1 and w >= 200 or k % 2 == 0 and y1 - y0 <= 14 * ticks or k % 4 == 0):
            o.append(f'<text x="{_n(ay-3)}" y="{_n(Y(k*ticks)+3)}" text-anchor="end">{str(int(k*ticks)).replace("-", "−")}</text>')
        k += 1
    for v in vlines:
        o.append(f'<path class="d" d="M{_n(X(v))} {m}V{h-m}"/>')
    for v in hlines:
        o.append(f'<path class="d" d="M{m} {_n(Y(v))}H{w-m}"/>')
    for i, f in enumerate(fns):
        lo, hi = x0, x1
        if isinstance(f, tuple):
            f, lo, hi = f
        d, pen, N = [], False, 160
        prev = None
        for j in range(N + 1):
            t = float(lo) + (float(hi) - float(lo)) * j / N
            try:
                v = float(f(t))
            except (ValueError, ZeroDivisionError, TypeError):
                pen = False; prev = None; continue
            pad = (y1 - y0) * .02
            if not (y0 - pad <= v <= y1 + pad) or (prev is not None and abs(v - prev) > (y1 - y0) * .6):
                pen = False; prev = v; continue
            d.append(("L" if pen else "M") + _n(X(t)) + " " + _n(Y(v)))
            pen = True; prev = v
        o.append(f'<path class="c{i+1}" d="{"".join(d)}"/>')
    for p in pts:
        px, py, full = p[:3]
        o.append(f'<circle class="{"pt" if full else "op"}" cx="{_n(X(px))}" cy="{_n(Y(py))}" r="3.6"/>')
        if len(p) > 3:
            o.append(f'<text class="lb" x="{_n(X(px)+7)}" y="{_n(Y(py)-6)}">{p[3]}</text>')
    o.append("</svg>")
    return "".join(o)


def numline(ivs=(), lo=-6, hi=6, pts=(), step=1, labels=True):
    """ivs: (a, b, closed_a, closed_b); None = infinite. pts: (x, label)."""
    w, h, m = 280, 54, 16
    lo, hi = float(lo), float(hi)
    X = lambda v: m + (float(v) - lo) / (hi - lo) * (w - 2 * m)
    o = [f'<svg class="fig nl" viewBox="0 0 {w} {h}" role="img"><path class="ax" d="M4 28H{w-4}"/>']
    k = 0
    while lo + k * step <= hi + 1e-9:
        v = lo + k * step
        o.append(f'<path class="ax" d="M{_n(X(v))} 24V32"/>')
        if labels:
            t = str(int(v)) if v == int(v) else f"{v:g}".replace(".", ",")
            o.append(f'<text x="{_n(X(v))}" y="46" text-anchor="middle">{t.replace("-", "−")}</text>')
        k += 1
    for a, b, ca, cb in ivs:
        xa, xb = (4 if a is None else X(a)), (w - 4 if b is None else X(b))
        o.append(f'<path class="iv" d="M{_n(xa)} 28H{_n(xb)}"/>')
        for v, c in ((a, ca), (b, cb)):
            if v is not None:
                o.append(f'<circle class="{"pt" if c else "op"}" cx="{_n(X(v))}" cy="28" r="4.5"/>')
    for v, l in pts:
        o.append(f'<circle class="pt" cx="{_n(X(v))}" cy="28" r="4.5"/><text class="lb" x="{_n(X(v))}" y="15" text-anchor="middle">{l}</text>')
    return "".join(o) + "</svg>"


def rtri(base="", height="", hyp="", angle="", top="", w=230, h=150):
    """Right triangle, right angle bottom right, marked angle bottom left."""
    A, B, C = (24, h - 26), (w - 44, h - 26), (w - 44, 18)
    return (f'<svg class="fig" viewBox="0 0 {w} {h}" role="img">'
            f'<path class="sh" d="M{A[0]} {A[1]}L{B[0]} {B[1]}L{C[0]} {C[1]}Z"/>'
            f'<path class="ax" d="M{B[0]-11} {B[1]}V{B[1]-11}H{B[0]}"/>'
            f'<text class="lb" x="{(A[0]+B[0])/2}" y="{A[1]+16}" text-anchor="middle">{base}</text>'
            f'<text class="lb" x="{B[0]+7}" y="{(B[1]+C[1])/2+4}">{height}</text>'
            f'<text class="lb" x="{(A[0]+C[0])/2-8}" y="{(A[1]+C[1])/2-6}" text-anchor="end">{hyp}</text>'
            f'<text class="lb" x="{A[0]+30}" y="{A[1]-6}">{angle}</text>'
            f'<text class="lb" x="{C[0]-13}" y="{C[1]+30}" text-anchor="middle">{top}</text></svg>')


def similar(a, b, c, d):
    """Two similar right triangles: small (base a, height b), large (base c, height d)."""
    return ('<svg class="fig" viewBox="0 0 270 140" role="img">'
            '<path class="sh" d="M14 112H84V66Z"/><path class="sh" d="M122 112H238V34Z"/>'
            f'<text class="lb" x="49" y="129" text-anchor="middle">{a}</text><text class="lb" x="89" y="93">{b}</text>'
            f'<text class="lb" x="180" y="129" text-anchor="middle">{c}</text><text class="lb" x="243" y="77">{d}</text></svg>')


def lshape(a, b, c, d):
    """Rectangle a x b with a c x d corner removed from the top right."""
    return ('<svg class="fig" viewBox="0 0 240 160" role="img"><path class="sh" d="M30 20H130V70H200V135H30Z"/>'
            f'<text class="lb" x="115" y="152" text-anchor="middle">{a}</text><text class="lb" x="24" y="82" text-anchor="end">{b}</text>'
            f'<text class="lb" x="165" y="64" text-anchor="middle">{c}</text><text class="lb" x="136" y="48">{d}</text></svg>')


def frac_bar(n, d):
    w = 220 / d
    return f'<svg class="fig nl" viewBox="0 0 240 50" role="img">' + "".join(
        f'<rect class="{"fl" if i < n else "em"}" x="{_n(10+i*w)}" y="8" width="{_n(w)}" height="32"/>' for i in range(d)) + "</svg>"
