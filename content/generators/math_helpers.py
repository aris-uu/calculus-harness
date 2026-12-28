"""Non-SVG callbacks available in JSON templates."""
import sympy as sp


def flip_signs(env, row, key="k"):
    """Reverse the signs when the coefficient is negative."""
    return row if env[key] > 0 else row.translate(str.maketrans("+-", "-+"))


def outer_signs(env, key="k"):
    """Signs of a quadratic outside and between its two roots."""
    return flip_signs(env, "+-+", key)


def double_root(env):
    """The sign changes at the simple root only."""
    return flip_signs(env, "--+" if env["a"] < env["b"] else "-++")


def degrees(env, fn):
    """Sine or cosine of an angle given in degrees."""
    x = sp.Symbol("x")
    return sp.Lambda(x, {"sin": sp.sin, "cos": sp.cos}[fn](x * sp.pi / 180))


def circle(env, pts, idx="t", lo=0, hi="2*pi", step="pi/12", at="pi/6", v="cos(t)", h="sin(t)"):
    """Interactive unit circle with a radius to the point at angle t."""
    radius = dict(e="tan(t)*x", lo="(cos(t)-Abs(cos(t)))/2", hi="(cos(t)+Abs(cos(t)))/2", c=2)
    return dict(x=(-1.5, 1.5), y=(-1.5, 1.5), fns=[dict(e="sqrt(1-x**2)", c=1),
                dict(e="-sqrt(1-x**2)", c=1), radius], pts=pts, vlines=[v] if v else (),
                hlines=[h] if h else (), sliders=[(idx, lo, hi, step, at)])


HELPERS = {fn.__name__: fn for fn in (flip_signs, outer_signs, double_root, degrees, circle)}
