"""SVG generators. Environment values are variant parameters, arguments are JSON."""
import math
import re
from html import escape

import figs
from expressions import ev
from figs import plot

FIGURES = {}


def figure(fn):
    FIGURES[fn.__name__] = fn
    return fn


def _label(value, env):
    if isinstance(value, str):
        return re.sub(r"#([^#]+)#", lambda m: str(ev(m[1], env)), value)
    return value


@figure
def rtri(env, base="", height="", hyp="", angle="", top=""):
    """Right triangle with labels on sides and angles."""
    return figs.rtri(*(_label(v, env) for v in (base, height, hyp, angle, top)))


@figure
def similar(env, a, b, c, d):
    """Similar triangles with corresponding sides labeled."""
    return figs.similar(*(_label(v, env) for v in (a, b, c, d)))


@figure
def lshape(env, a, b, c, d):
    """Rectangle with a corner removed."""
    return figs.lshape(*(_label(v, env) for v in (a, b, c, d)))


@figure
def frac_bar(env, n, d):
    """Shade n of d equal parts."""
    n, d = (int(_label(v, env)) for v in (n, d))
    if not 0 < d <= 500:
        raise ValueError("invalid bar divisions")
    return figs.frac_bar(n, d)


@figure
def frac_bars(env, pairs):
    """Stacked equal-width fraction bars with right-side n/d labels."""
    resolved = []
    for pair in pairs:
        n, d = (int(_label(v, env)) for v in pair)
        if not (0 < d <= 500 and 0 <= n <= d):
            raise ValueError("invalid bar pair")
        resolved.append((n, d))
    if not resolved:
        raise ValueError("expected at least one bar pair")
    return figs.frac_bars(resolved)


@figure
def frac_grid(env, a, b, c, d):
    """b x d area model for multiplying a/b and c/d."""
    a, b, c, d = (int(_label(v, env)) for v in (a, b, c, d))
    if not (0 < b <= 50 and 0 < d <= 50 and 0 <= a <= b and 0 <= c <= d):
        raise ValueError("invalid fraction grid dimensions")
    return figs.frac_grid(a, b, c, d)


@figure
def frac_mixed(env, w, a, b):
    """w full bars plus one partial bar a/b."""
    w, a, b = (int(_label(v, env)) for v in (w, a, b))
    if not (0 <= w <= 20 and 0 < b <= 100 and 0 <= a <= b):
        raise ValueError("invalid mixed fraction parameters")
    return figs.frac_mixed(w, a, b)


@figure
def frac_of(env, a, b, total):
    """b equal cells with a shaded for finding a/b of total."""
    a, b, total = (int(_label(v, env)) for v in (a, b, total))
    if not (0 < b <= 50 and 0 <= a <= b and total % b == 0):
        raise ValueError("invalid fraction-of parameters")
    return figs.frac_of(a, b, total)


@figure
def numline(env, ivs=(), lo=-6, hi=6, pts=(), step=1, labels=True):
    """Number line with intervals and labeled points."""
    return figs.numline(ivs, lo, hi, pts, step, labels)


@figure
def slices(env, line, end, half=False, shrink=False):
    """Solid with square or semicircular cross sections."""
    return figs.slices(line, end, half, shrink)


@figure
def tank(env, depth, height):
    """Rectangular water tank."""
    return figs.tank(depth, height)


@figure
def piecewise(env, a=None, b=None):
    """Two line segments with a jump at x = 1."""
    static = a is not None
    if not static:
        a, b = int(env["a"]), int(env["b"])
    svg = plot([(lambda x: x + b - 1, -5 if not static else -4, 1),
                (lambda x: -x + a + 1, 1, 5)], pts=[(1, b, False), (1, a, True)])
    return svg if static else svg.replace("c2", "c1")


@figure
def curve(env, name):
    """Basic curve by index (square, cubic, root, reciprocal, absolute value)."""
    return plot([(lambda x: x * x, lambda x: x ** 3, math.sqrt, lambda x: 1 / x, abs)[name]])


@figure
def exponential(env):
    """Growing, decaying or reflected exponential."""
    functions = {"growth": lambda x: 2 ** x, "decay": lambda x: 2 ** -x,
                 "triple": lambda x: 3 ** x, "negative": lambda x: -2 ** x}
    return plot([functions[env["r"][4]]])


@figure
def log_plot(env, name):
    """Exponential or logarithm with an optional reflection."""
    functions = {"log": math.log, "exp": math.exp, "neg_log": lambda x: -math.log(x),
                 "log_neg": lambda x: math.log(-x)}
    return plot([functions[name]], w=150)


@figure
def hole(env):
    """Quadratic with a removable discontinuity."""
    c, m, level, value = (int(env[k]) for k in ("c", "m", "L", "V"))
    return plot([lambda x: level + m * (x - c) / 2 + (x - c) ** 2 / 10],
                pts=[(c, level, False), (c, value, True)])


@figure
def asymptote(env, mode):
    """Reciprocal or reciprocal square with both asymptotes shown."""
    b, c = int(env["b"]), int(env["c"])
    functions = {"positive": lambda x: b + 1 / (x - c), "negative": lambda x: b - 1 / (x - c),
                 "square": lambda x: b + 1 / (x - c) ** 2}
    return plot([functions[mode]], w=150, vlines=[c], hlines=[b])


def _h(p, x):
    return int(p["k"]) + (x - int(p["c"])) / 2


def one(svg):
    return svg.replace('class="c2"', 'class="c1"').replace('class="c3"', 'class="c1"')


@figure
def derivative_pair(env, index, derivative):
    """A curve or its derivative, selected from a shuffled list of indices."""
    pairs = [(lambda x: x * x / 2 - 2, lambda x: x), (lambda x: 2 - x * x / 2, lambda x: -x),
             (lambda x: x ** 3 / 9 - x, lambda x: x * x / 3 - 1), (lambda x: x - x ** 3 / 9, lambda x: 1 - x * x / 3),
             (lambda x: 2 * x - 1, lambda x: 2), (lambda x: 3 - x / 2, lambda x: -.5),
             (lambda x: 3 * math.sin(x), lambda x: 3 * math.cos(x))]
    return plot([pairs[env["t"][index]][derivative]], w=150)


@figure
def trig_cycle(env, offset=0, width=240):
    """Successive derivatives of sine."""
    funcs = (math.sin, math.cos, lambda x: -math.sin(x), lambda x: -math.cos(x))
    if width not in (150, 200, 240):
        raise ValueError("invalid plot width")
    return plot([funcs[(env["j"] + offset) % 4]], xr=(-math.pi, 2 * math.pi), yr=(-2, 2), pi=True, w=width)


@figure
def shifted_curve(env, name):
    """Miniature shifted function or derivative."""
    fn = {"up": lambda u: u*u/2 - 2, "identity": lambda u: u, "down": lambda u: 2 - u*u/2,
          "negative": lambda u: -u, "cubic": lambda u: u**3/6, "square": lambda u: u*u/2}[name]
    return plot([lambda x: fn(x - int(env["a"]))], xr=(-4, 4), yr=(-4, 4), w=144)


@figure
def linear_approximation(env):
    """Function with tangent at its approximation point."""
    funcs = {r"\sqrt{x}": math.sqrt, "x^2": lambda x: x * x / 4, r"\dfrac{1}{x}": lambda x: 4 / x,
             r"\sqrt[3]{x}": lambda x: 2 * x ** (1 / 3), "x^3": lambda x: x ** 3 / 12}
    name = env["u"][0]
    f, x0 = funcs[name], 4 if name == r"\sqrt{x}" else 2
    m = (f(x0 + 1e-5) - f(x0 - 1e-5)) / 2e-5
    return plot([(f, .02, 6), (lambda x: f(x0) + m * (x - x0), -1, 6)],
                xr=(-1, 6), yr=(-1, 6), pts=[(x0, f(x0), True)])


@figure
def area(env, cols, rows, cells):
    """Rectangle cut into parts: a product as an area. cols, rows: (label, size). cells: text in each part."""
    X, Y, u = [44], [28], 150 / sum(c[1] for c in cols)
    for c in cols: X.append(X[-1] + c[1] * u)
    for r in rows: Y.append(Y[-1] + r[1] * u)
    o = [f'<svg class="fig" viewBox="0 0 {X[-1] + 44:.0f} {Y[-1] + 14:.0f}" role="img"><path class="sh" d="M{X[0]} {Y[0]}H{X[-1]:.1f}V{Y[-1]:.1f}H{X[0]}Z"/>']
    o += [f'<path class="ax" d="M{x:.1f} {Y[0]}V{Y[-1]:.1f}"/>' for x in X[1:-1]] + [f'<path class="ax" d="M{X[0]} {y:.1f}H{X[-1]:.1f}"/>' for y in Y[1:-1]]
    t = lambda x, y, s: f'<text class="lb" x="{x:.1f}" y="{y + 4:.1f}" text-anchor="middle">{escape(str(s), quote=True)}</text>'
    o += [t((a + b) / 2, 16, c[0]) for a, b, c in zip(X, X[1:], cols)] + [t(30, (a + b) / 2, r[0]) for a, b, r in zip(Y, Y[1:], rows)]
    o += [t((X[j] + X[j + 1]) / 2, (Y[i] + Y[i + 1]) / 2, s) for i, row in enumerate(cells) for j, s in enumerate(row)]
    return "".join(o) + "</svg>"


@figure
def integer_point(p):
    return figs.numline(pts=[(p['a'], 'P')], labels=False, step=1, lo=int(p['l']), hi=int(p['l']) + 10).replace('</svg>', ''.join((f'''<text x="{16 + (k - int(p['l'])) * 24.8:.1f}" y="46" text-anchor="middle">{k}</text>''' for k in (0, 1))) + '</svg>')


@figure
def fraction_point(p):
    return figs.numline(pts=[(float(p['n']) / float(p['d']), 'P')], lo=0, hi=2, step=1 / float(p['d']), labels=False).replace('</svg>', '<text x="16" y="46" text-anchor="middle">0</text><text x="140" y="46" text-anchor="middle">1</text><text x="264" y="46" text-anchor="middle">2</text></svg>')


@figure
def open_closed(p):
    return figs.numline([(p['a'], p['b'], False, True)])


@figure
def coordinate(p):
    return plot([], pts=[(int(p['a']), int(p['b']), True, 'P')])


@figure
def slope(p):
    return plot([lambda x: int(p['n']) / int(p['d']) * x + 1], pts=[(0, 1, True), (int(p['d']), 1 + int(p['n']), True)])


@figure
def line(p):
    return plot([lambda x: int(p['m']) * x + int(p['c'])])


@figure
def vertical_test(p):
    return plot([(lambda x, s=s: s * math.sqrt(max(0, int(p['r']) ** 2 - (x - int(p['k'])) ** 2)), int(p['k']) - int(p['r']), int(p['k']) + int(p['r'])) for s in (1, -1)] if p['r'] < 4 else [lambda x: math.sqrt(x - int(p['k']) + 1), lambda x: -math.sqrt(x - int(p['k']) + 1)], w=150).replace('c2', 'c1')


@figure
def parabola(p):
    return plot([lambda x: x * x - 3], w=150)


@figure
def decreasing(p):
    return plot([lambda x: -x / 2 + int(p['k'])], w=150)


@figure
def absolute(p):
    return plot([lambda x: abs(x) - 2], w=150)


@figure
def vertex(p):
    return plot([lambda x: int(p['a']) * (x - int(p['h'])) ** 2 + int(p['k'])])


@figure
def cubic(p):
    return plot([lambda x: int(p['a']) * (x ** 3 - 12 * x) / 8 + int(p['b'])])


@figure
def two_roots(p):
    return plot([lambda x: 0.5 * p['s'][0] * (x - int(p['a'])) * (x - int(p['b']))])


@figure
def shifted_cubic(p):
    return plot([lambda x: ((x - int(p['c'])) ** 3 - 12 * (x - int(p['c']))) / 8 + int(p['b'])])


@figure
def intersections(p):
    return plot([lambda x: int(p['m']) * x + int(p['b']), lambda x: (x - int(p['p'])) * (x - int(p['q'])) + int(p['m']) * x + int(p['b'])])


@figure
def sqrt(p):
    return plot([lambda x: math.sqrt(x)], w=150)


@figure
def square(p):
    return plot([lambda x: x * x], w=150)


@figure
def reciprocal(p):
    return plot([lambda x: 1 / x], w=150)


@figure
def absolute_value(p):
    return plot([lambda x: abs(x)], w=150)


@figure
def distance(p):
    return plot([lambda x: abs(x - int(p['a']))])


@figure
def sqrt_neg(p):
    return plot([lambda x: math.sqrt(-x)], w=150)


@figure
def neg_sqrt(p):
    return plot([lambda x: -math.sqrt(x)], w=150)


@figure
def neg_sqrt_neg(p):
    return plot([lambda x: -math.sqrt(-x)], w=150)


@figure
def maximum(p):
    return plot([lambda x: -(x - int(p['a'])) ** 2 + int(p['b'])])


@figure
def three_roots(p):
    return plot([lambda x: p['t'][1] * x * (x * x - int(p['r']) ** 2)], w=150)


@figure
def opposite_roots(p):
    return plot([lambda x: -p['t'][1] * x * (x * x - int(p['r']) ** 2)], w=150)


@figure
def repeated_zero(p):
    return plot([lambda x: abs(p['t'][1]) * x * x * (x - int(p['r']))], w=150)


@figure
def symmetric_roots(p):
    return plot([lambda x: (x * x - int(p['r']) ** 2) / 3], w=150)


@figure
def rational(p):
    return plot([lambda x: x / (x - int(p['a']))], w=150, vlines=[int(p['a'])], hlines=[1])


@figure
def opposite_asymptote(p):
    return plot([lambda x: x / (x + int(p['a']))], w=150, vlines=[-int(p['a'])], hlines=[1])


@figure
def shifted_reciprocal(p):
    return plot([lambda x: 1 / (x - int(p['a']))], w=150, vlines=[int(p['a'])])


@figure
def neg_rational(p):
    return plot([lambda x: -x / (x - int(p['a']))], w=150, vlines=[int(p['a'])], hlines=[-1])


@figure
def sine(p):
    return plot([math.sin], xr=(-math.pi, 2 * math.pi), yr=(-2, 2), pi=True)


@figure
def cosine(p):
    return plot([math.cos], xr=(-math.pi, 2 * math.pi), yr=(-2, 2), pi=True)


@figure
def neg_sine(p):
    return plot([lambda x: -math.sin(x)], xr=(-math.pi, 2 * math.pi), yr=(-2, 2), pi=True)


@figure
def jump(p):
    return one(plot([(lambda x: int(p['A']) + (x - int(p['c'])) / 2, -5, int(p['c'])), (lambda x: int(p['B']) - (x - int(p['c'])) / 2, int(p['c']), 5)], pts=[(int(p['c']), int(p['A']), int(p['v']) == 0), (int(p['c']), int(p['B']), int(p['v']) == 1)]))


@figure
def swapped_asymptote(p):
    return plot([lambda x: int(p['c']) + 1 / (x - int(p['b']))], w=150, vlines=[int(p['b'])], hlines=[int(p['c'])])


@figure
def missing_point(p):
    return plot([lambda x: _h(p, x)], w=150, pts=[(int(p['c']), int(p['k']), False)])


@figure
def split_line(p):
    return one(plot([(lambda x: _h(p, x) - 1, -5, int(p['c'])), (lambda x: _h(p, x) + 2, int(p['c']), 5)], w=150, pts=[(int(p['c']), int(p['k']) - 1, True), (int(p['c']), int(p['k']) + 2, False)]))


@figure
def displaced_point(p):
    return plot([lambda x: _h(p, x)], w=150, pts=[(int(p['c']), int(p['k']), False), (int(p['c']), int(p['k']) + 2, True)])


@figure
def slope_point(p):
    return plot([lambda x: p['t'][2] * (x - p['t'][0]) ** 2 / 3 + p['t'][1]], pts=[(p['t'][3], p['t'][2] * (p['t'][3] - p['t'][0]) ** 2 / 3 + p['t'][1], True, 'P')])


@figure
def signed_cubic(p):
    return plot([lambda x: p['s'] * ((x - int(p['c'])) ** 3 - 12 * (x - int(p['c']))) / 8 + int(p['b'])])


@figure
def corner(p):
    return plot([lambda x: 2 * abs(x - int(p['c'])) - 2], w=150)


@figure
def jump_line(p):
    return plot([(lambda x: (x - int(p['c'])) / 2 - 2, -5, int(p['c']) - 0.001), (lambda x: (x - int(p['c'])) / 2 + 2, int(p['c']), 5)], w=150, pts=[(int(p['c']), 2, True), (int(p['c']), -2, False)]).replace('"c2"', '"c1"')


@figure
def vertical_tangent(p):
    return plot([lambda x: 2 * math.copysign(abs(x - int(p['c'])) ** (1 / 3), x - int(p['c']))], w=150)


@figure
def horizontal_tangent(p):
    return plot([lambda x: (x - int(p['c'])) ** 2 / 2 - 2], w=150)


@figure
def two_sines(p):
    return plot([lambda x: math.sin(int(p['a']) * x), lambda x: math.sin(x)], xr=(-math.pi / 2, math.pi / 2), yr=(-1.5, 1.5), pi=True)


@figure
def square_slices(e):
    return figs.slices(f"y = {e['a']}x", str(e['b']))


@figure
def semicircle_slices(e):
    return figs.slices(f"y = {e['a']} − x", str(e['a']), half=True, shrink=True)


@figure
def disk(e):
    return figs.revolve(lambda x: x ** 0.5, labels=[(0.3, 0.85, f"y = √({e['a']}x)", 'end'), (1.12, 0.1, str(e['b']), 'start')], axis='x')


@figure
def washer(e):
    return figs.revolve(lambda x: 0.35 + 0.65 * x, lambda x: 0.35, [(0.3, 0.85, f"y = x + {e['a']}", 'end'), (1.07, 0.27, f"y = {e['a']}", 'start')], axis='x')


@figure
def washer_below(e):
    return figs.revolve(lambda x: 1, lambda x: 1 - 0.6 * x, [(0.36, 0.6, 'y = x', 'end'), (1.07, 1.05, 'x', 'start')], below=True, axis=f"y = {e['a']}")


@figure
def cylindrical_shell(e):
    return figs.shell(f"x = −{e['b']}", f"y = {e['a']} − x", str(e['a']))


@figure
def water_tank(e):
    return figs.tank(f"{e['b']} m", f"{e['H']} m")


@figure
def conical_tank(e):
    return figs.cone(f"{e['a']} m", f"{2 * e['a']} m")
