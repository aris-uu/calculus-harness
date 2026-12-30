"""SVG figures. Colours come from CSS classes so figures follow the theme."""
import math
import re
from html import escape

_NUM_RE = re.compile(r"-?\d+(?:\.\d+)?")


def _n(v):
    s = f"{float(v):.1f}"
    return s[:-2] if s.endswith(".0") else s


def plot(fns, xr=(-5, 5), yr=(-5, 5), pts=(), w=240, ticks=1, xl=None, pi=False, vlines=(), hlines=()):
    """fns: list of f or (f, lo, hi). pts: (x, y, filled[, label]). pi: x axis in units of pi/2."""
    w = int(w)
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
            o.append(f'<text class="lb" x="{_n(X(px)+7)}" y="{_n(Y(py)-6)}">{escape(str(p[3]), quote=True)}</text>')
    o.append("</svg>")
    return "".join(o)


def numline(ivs=(), lo=-6, hi=6, pts=(), step=1, labels=True):
    """ivs: (a, b, closed_a, closed_b); None = infinite. pts: (x, label)."""
    w, h, m = 280, 54, 16
    lo, hi = float(lo), float(hi)
    if not (lo < hi and step > 0 and (hi - lo) / step <= 1000):
        raise ValueError("invalid number line range")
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
        o.append(f'<circle class="pt" cx="{_n(X(v))}" cy="28" r="4.5"/><text class="lb" x="{_n(X(v))}" y="15" text-anchor="middle">{escape(str(l), quote=True)}</text>')
    return "".join(o) + "</svg>"


def rtri(base="", height="", hyp="", angle="", top="", w=230, h=150):
    """Right triangle, right angle bottom right, marked angle bottom left."""
    w, h = int(w), int(h)
    A, B, C = (24, h - 26), (w - 44, h - 26), (w - 44, 18)
    return (f'<svg class="fig" viewBox="0 0 {w} {h}" role="img">'
            f'<path class="sh" d="M{A[0]} {A[1]}L{B[0]} {B[1]}L{C[0]} {C[1]}Z"/>'
            f'<path class="ax" d="M{B[0]-11} {B[1]}V{B[1]-11}H{B[0]}"/>'
            f'<text class="lb" x="{(A[0]+B[0])/2}" y="{A[1]+16}" text-anchor="middle">{escape(str(base), quote=True)}</text>'
            f'<text class="lb" x="{B[0]+7}" y="{(B[1]+C[1])/2+4}">{escape(str(height), quote=True)}</text>'
            f'<text class="lb" x="{(A[0]+C[0])/2-8}" y="{(A[1]+C[1])/2-6}" text-anchor="end">{escape(str(hyp), quote=True)}</text>'
            f'<text class="lb" x="{A[0]+30}" y="{A[1]-6}">{escape(str(angle), quote=True)}</text>'
            f'<text class="lb" x="{C[0]-13}" y="{C[1]+30}" text-anchor="middle">{escape(str(top), quote=True)}</text></svg>')


def similar(a, b, c, d):
    """Two similar right triangles: small (base a, height b), large (base c, height d)."""
    return ('<svg class="fig" viewBox="0 0 270 140" role="img">'
            '<path class="sh" d="M14 112H84V66Z"/><path class="sh" d="M122 112H238V34Z"/>'
            f'<text class="lb" x="49" y="129" text-anchor="middle">{escape(str(a), quote=True)}</text><text class="lb" x="89" y="93">{escape(str(b), quote=True)}</text>'
            f'<text class="lb" x="180" y="129" text-anchor="middle">{escape(str(c), quote=True)}</text><text class="lb" x="243" y="77">{escape(str(d), quote=True)}</text></svg>')


def lshape(a, b, c, d):
    """Rectangle a x b with a c x d corner removed from the top right."""
    return ('<svg class="fig" viewBox="0 0 240 160" role="img"><path class="sh" d="M30 20H130V70H200V135H30Z"/>'
            f'<text class="lb" x="115" y="152" text-anchor="middle">{escape(str(a), quote=True)}</text><text class="lb" x="24" y="82" text-anchor="end">{escape(str(b), quote=True)}</text>'
            f'<text class="lb" x="165" y="64" text-anchor="middle">{escape(str(c), quote=True)}</text><text class="lb" x="136" y="48">{escape(str(d), quote=True)}</text></svg>')


def frac_bar(n, d):
    w = 220 / d
    return f'<svg class="fig nl" viewBox="0 0 240 50" role="img">' + "".join(
        f'<rect class="{"fl" if i < n else "em"}" x="{_n(10+i*w)}" y="8" width="{_n(w)}" height="32"/>' for i in range(d)) + "</svg>"


def frac_bars(pairs):
    """Stacked equal-width fraction bars with right-side n/d labels."""
    x0, bw, bh, gap, m = 10, 210, 28, 12, 8
    h = 2 * m + len(pairs) * bh + max(0, len(pairs) - 1) * gap
    o = [f'<svg class="fig nl" viewBox="0 0 276 {h}" role="img">']
    for r, (n, d) in enumerate(pairs):
        y = m + r * (bh + gap)
        cw = bw / d
        for i in range(d):
            o.append(f'<rect class="{"fl" if i < n else "em"}" x="{_n(x0 + i * cw)}" y="{_n(y)}" width="{_n(cw)}" height="{bh}"/>')
        o.append(f'<text class="lb" x="228" y="{_n(y + bh / 2 + 4.5)}">{escape(f"{n}/{d}", quote=True)}</text>')
    o.append("</svg>")
    return "".join(o)


def frac_grid(a, b, c, d):
    """b x d area model for a/b x c/d with .fl2 row/column tints and .fl overlap."""
    x0, y0, gw, gh = 54, 32, 168, 108
    cw, ch = gw / d, gh / b
    o = ['<svg class="fig" viewBox="0 0 246 170" role="img">']
    for r in range(b):
        for col in range(d):
            cls = "fl" if (r < a and col < c) else "fl2" if (r < a or col < c) else "em"
            o.append(f'<rect class="{cls}" x="{_n(x0 + col * cw)}" y="{_n(y0 + r * ch)}" width="{_n(cw)}" height="{_n(ch)}"/>')
    if c > 0:
        cx1 = x0 + c * cw
        o.append(f'<path class="ax" d="M{_n(x0)} 26V22H{_n(cx1)}V26"/>')
        o.append(f'<text class="lb" x="{_n((x0 + cx1) / 2)}" y="16" text-anchor="middle">{escape(f"{c}/{d}", quote=True)}</text>')
    if a > 0:
        ry1 = y0 + a * ch
        o.append(f'<path class="ax" d="M48 {_n(y0)}H44V{_n(ry1)}H48"/>')
        o.append(f'<text class="lb" x="38" y="{_n((y0 + ry1) / 2 + 4.5)}" text-anchor="end">{escape(f"{a}/{b}", quote=True)}</text>')
    o.append(f'<text class="lb" x="{_n(x0 + gw / 2)}" y="160" text-anchor="middle">{escape(f"{a}/{b} × {c}/{d} = {a * c}/{b * d}", quote=True)}</text>')
    o.append("</svg>")
    return "".join(o)


def frac_mixed(w, a, b):
    """w full bars + 1 partial bar, labeled 'w a/b = (wb+a)/b'."""
    count = w + 1
    W, m, y0, bh = 280, 10, 20, 28
    gap = 10 if count <= 4 else 6
    bw = (W - 2 * m - gap * (count - 1)) / count
    cw = bw / b
    o = [f'<svg class="fig nl" viewBox="0 0 {W} 76" role="img">']
    for k in range(count):
        bx = m + k * (bw + gap)
        filled = b if k < w else a
        for i in range(b):
            o.append(f'<rect class="{"fl" if i < filled else "em"}" x="{_n(bx + i * cw)}" y="{y0}" width="{_n(cw)}" height="{bh}"/>')
        o.append(f'<text x="{_n(bx + bw / 2)}" y="14" text-anchor="middle">{escape(f"{filled}/{b}", quote=True)}</text>')
    o.append(f'<text class="lb" x="{_n(W / 2)}" y="68" text-anchor="middle">{escape(f"{w} {a}/{b} = {w * b + a}/{b}", quote=True)}</text>')
    o.append("</svg>")
    return "".join(o)


def frac_of(a, b, total):
    """b cells (a shaded) with per-cell value total // b, top total bracket, and bottom a/b bracket."""
    W, x0, bw, y0, bh = 260, 15, 230, 34, 30
    cw = bw / b
    part = total // b
    o = [f'<svg class="fig nl" viewBox="0 0 {W} 98" role="img">']
    o.append(f'<path class="ax" d="M{x0} 28V22H{x0 + bw}V28"/>')
    o.append(f'<text class="lb" x="{_n(x0 + bw / 2)}" y="16" text-anchor="middle">{escape(str(total), quote=True)}</text>')
    for i in range(b):
        cx = x0 + i * cw
        o.append(f'<rect class="{"fl" if i < a else "em"}" x="{_n(cx)}" y="{y0}" width="{_n(cw)}" height="{bh}"/>')
        o.append(f'<text class="lb" x="{_n(cx + cw / 2)}" y="{_n(y0 + bh / 2 + 4.5)}" text-anchor="middle">{escape(str(part), quote=True)}</text>')
    if a > 0:
        ax1 = x0 + a * cw
        lx = max(44.0, min(W - 44.0, (x0 + ax1) / 2))
        o.append(f'<path class="ax" d="M{x0} 70V76H{_n(ax1)}V70"/>')
        o.append(f'<text class="lb" x="{_n(lx)}" y="92" text-anchor="middle">{escape(f"{a}/{b} = {a * part}", quote=True)}</text>')
    o.append("</svg>")
    return "".join(o)


# ---------- solids (class "solid": small files, so dsl.py keeps all number versions) ----------
def _svg(w, h, body):
    return f'<svg class="fig solid" viewBox="0 0 {w} {h}" role="img">' + "".join(body) + "</svg>"


def _path(pts, close=False):
    return "M" + "L".join(f"{_n(x)} {_n(y)}" for x, y in pts) + ("Z" if close else "")


def _lab(x, y, text, anchor="middle"):
    if anchor not in ("start", "middle", "end"):
        raise ValueError("invalid text anchor")
    if not (_NUM_RE.fullmatch(str(x)) and _NUM_RE.fullmatch(str(y))):
        raise ValueError("invalid label coordinate")
    return f'<text class="lb" x="{x}" y="{y}" text-anchor="{anchor}">{escape(str(text), quote=True)}</text>'


def slices(line, end, half=False, shrink=False):
    """Solid on a triangular base under a line, drawn as upright slices: squares, or half discs with half=True.
    The slices grow with x, or shrink to a point with shrink=True. line: label of the line, end: label of the last x."""
    P = lambda x, y, z: (66 + 148 * x - 45 * y, 100 + 38 * y - 72 * z)
    s = (lambda x: 1 - x) if shrink else (lambda x: x)
    base = [P(0, 0, 0), P(1, 0, 0), P(1, 1, 0)] if not shrink else [P(0, 0, 0), P(1, 0, 0), P(0, 1, 0)]
    o = [f'<path class="ax" d="{_path([P(0, 0, 0), P(1.2, 0, 0)])}"/><path class="ax" d="{_path([P(0, 0, 0), P(0, 1.15, 0)])}"/>',
         f'<path class="fl" fill-opacity=".45" stroke-width="1.5" d="{_path(base, True)}"/>']
    for i, x in enumerate((0, .2, .4, .6, .8) if shrink else (.2, .4, .6, .8, 1)):
        d = s(x)
        pts = [P(x, d / 2 * (1 - math.cos(math.pi * k / 12)), d / 2 * math.sin(math.pi * k / 12)) for k in range(13)] if half else \
              [P(x, 0, 0), P(x, d, 0), P(x, d, d), P(x, 0, d)]
        main = i == (1 if shrink else 3)
        o.append(f'<path class="fl" fill-opacity="{".95" if main else ".25"}" stroke-width="{1.8 if main else .8}" d="{_path(pts, True)}"/>')
    if not half:
        o += [f'<path class="sh" stroke-opacity=".5" d="{_path([P(1, 0, 1), P(0, 0, 0), P(1, 1, 1)])}"/>']
    lx, ly = P(.5, .5, 0)
    o += [_lab(252, 104, "x"), _lab(P(0, 1.15, 0)[0] - 7, _n(P(0, 1.15, 0)[1] + 4), "y"),
          _lab(_n(P(1, 0, 0)[0] + 5), 115, end, "start"),
          _lab(_n(lx + (14 if shrink else -14)), _n(ly + (17 if shrink else 16)), line, "start" if shrink else "end")]
    return _svg(262, 152, o)


def revolve(R, r=None, labels=(), below=False, axis="", t=.6):
    """Region turned about a horizontal axis. R, r: outer and inner distance to the axis for x from 0 to 1, as parts of 1.
    below: the region lies under the axis. labels: (x, distance, text, anchor), distance counted towards the region."""
    c, k, w = 80, 58, 150
    X = lambda x: 45 + w * x
    Y = lambda d, side=1: c + (d if below else -d) * k * side
    r = r or (lambda x: 0)
    xs = [(i / 20) ** 2 for i in range(21)]
    line = lambda f, side: _path([(X(x), Y(f(x), side)) for x in xs])
    ring = lambda x, f: f"M{_n(X(x))} {_n(c - k * f(x))}a{_n(k * f(x) * .22)} {_n(k * f(x))} 0 1 0 .01 0Z" if f(x) else ""
    o = [f'<path class="fl" fill-opacity=".55" stroke-width="1.8" d="{_path([(X(x), Y(R(x))) for x in xs] + [(X(x), Y(r(x))) for x in reversed(xs)], True)}"/>',
         f'<path class="sh" stroke-opacity=".45" d="{line(R, -1)}"/>']
    if r(1) or r(.5):
        o.append(f'<path class="sh" stroke-opacity=".45" d="{line(r, -1)}"/>')
    o += [f'<path class="sh" stroke-opacity=".45" d="{ring(x, R)}{ring(x, r)}"/>' for x in (0, 1)]
    o += [f'<path class="fl" fill-rule="evenodd" fill-opacity=".9" d="{ring(t, R)}{ring(t, r)}"/>',
          f'<path class="c1" d="M{_n(X(t))} {_n(Y(r(t)))}V{_n(Y(R(t)))}"/>',
          f'<path class="ax d" d="M12 {c}H236"/>', _lab(240, c + 4, axis, "start")]
    o += [_lab(_n(X(x)), _n(Y(d)), text, a) for x, d, text, a in labels]
    return _svg(280, 160, o)


def shell(axis, line, end):
    """Region under a falling line, turned about a vertical line to its left, with one thin shell."""
    a, x0, w, y0, h = 125, 150, 85, 122, 92           # axis, left end of the region, its width, floor, its height
    t, ht = x0 + .4 * w, .6 * h
    rx, ry = t - a, 9
    o = [f'<path class="ax" d="M8 {y0}H268"/>',
         f'<path class="fl" fill-opacity=".55" stroke-width="1.8" d="M{x0} {y0}V{y0-h}L{x0+w} {y0}Z"/>',
         f'<path class="sh" stroke-opacity=".45" d="M{2*a-x0} {y0}V{y0-h}L{2*a-x0-w} {y0}"/>',
         f'<path class="fl" fill-opacity=".6" d="M{_n(a-rx)} {_n(y0-ht)}V{y0}A{_n(rx)} {ry} 0 0 0 {_n(t)} {y0}V{_n(y0-ht)}A{_n(rx)} {ry} 0 0 1 {_n(a-rx)} {_n(y0-ht)}Z"/>',
         f'<ellipse class="em" cx="{a}" cy="{_n(y0-ht)}" rx="{_n(rx)}" ry="{ry}"/>',
         f'<path class="c1" d="M{_n(t)} {y0}V{_n(y0-ht)}"/>',
         f'<path class="ax d" d="M{a} 16V146"/>', _lab(a - 6, 22, axis, "end"),
         _lab(_n(x0 + .55 * w + 6), _n(y0 - .5 * h - 4), line, "start"), _lab(x0 + w, y0 + 16, end), _lab(274, y0 + 4, "x")]
    return _svg(284, 152, o)


def tank(depth, height):
    """Upright tank with water, one thin layer at height y, and the outlet above. depth: of the water, height: of the outlet."""
    o = ['<path class="fl" fill-opacity=".35" stroke-opacity="0" d="M70 60H190V140H70Z"/>',
         '<path class="sh" d="M70 34V140H190V34"/><path class="sh" stroke-opacity=".5" d="M70 60H190"/>',
         '<path class="fl" fill-opacity=".95" stroke-width="1.2" d="M70 102H190V110H70Z"/>',
         '<path class="ax d" d="M56 14H246"/><path class="c1" d="M130 102V20M125 27L130 19L135 27"/>',
         '<path class="ax" d="M44 60V140M40 60H48M40 140H48M216 14V140M212 14H220M212 140H220"/>',
         _lab(36, 104, depth, "end"), _lab(224, 82, height, "start"), _lab(196, 110, "y", "start")]
    return _svg(262, 150, o)


def cone(radius, height):
    """Tank shaped like a cone with its tip down, one thin layer at height y."""
    o = ['<path class="fl" fill-opacity=".35" stroke-width="1.5" d="M60 32L125 142L190 32A65 11 0 0 0 60 32Z"/>',
         '<ellipse class="em" cx="125" cy="32" rx="65" ry="11"/>',
         '<ellipse class="fl" fill-opacity=".95" stroke-width="1.2" cx="125" cy="87" rx="32.5" ry="6"/>',
         '<path class="c1" d="M125 32H190"/><path class="ax" d="M212 32V142M208 32H216M208 142H216"/>',
         _lab(156, 18, radius), _lab(220, 92, height, "start"), _lab(164, 92, "y", "start")]
    return _svg(262, 150, o)
