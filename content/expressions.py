"""Small expression interpreter. Source strings are never executed as Python."""
import ast
import math
import operator
import re
from functools import lru_cache

import sympy as sp

SYM = {c: sp.Symbol(c) for c in "xyztuhknrspqmvwPVALC"}
SYM.update(th=sp.Symbol("theta"), theta=sp.Symbol("theta"), alpha=sp.Symbol("alpha"))
FUNCTIONS = {name: getattr(sp, name) for name in "sin cos tan sec csc cot exp log sqrt Abs".split()}
CONSTANTS = {name: getattr(sp, name) for name in ("pi", "E", "I", "oo", "nan")}
MAX_BITS = 16384
MAX_OPS = 2000
MAX_EXPAND_TERMS = 512


def _max_bits(value):
    if isinstance(value, bool):
        return 0
    if isinstance(value, (int, sp.Integer)):
        return int(value).bit_length()
    if isinstance(value, sp.Rational):
        return max(int(value.p).bit_length(), int(value.q).bit_length())
    if isinstance(value, sp.Basic):
        return max((_max_bits(atom) for atom in value.atoms(sp.Integer, sp.Rational)), default=0)
    if isinstance(value, (tuple, list)):
        return max((_max_bits(item) for item in value), default=0)
    return 0


def _check_size(value):
    if _max_bits(value) > MAX_BITS:
        raise ValueError("number too large")
    if isinstance(value, sp.Basic) and sp.count_ops(value) > MAX_OPS:
        raise ValueError("expression too large")
    return value


def _power(a, b):
    limit = 20000 if isinstance(a, sp.Symbol) else 1000
    if isinstance(b, (int, float, sp.Number)) and abs(b) > limit:
        raise ValueError("exponent too large")
    base_bits = _max_bits(a)
    exp_ceil = None
    if isinstance(b, (int, sp.Integer)) and not isinstance(b, bool):
        exp_ceil = abs(int(b))
    elif isinstance(b, sp.Rational):
        exp_ceil = (abs(int(b.p)) + abs(int(b.q)) - 1) // abs(int(b.q))
    elif isinstance(b, (float, sp.Float)) and not isinstance(b, bool):
        fb = abs(float(b))
        if math.isfinite(fb):
            exp_ceil = math.ceil(fb)
    if exp_ceil is not None and base_bits > 0 and base_bits * exp_ceil > MAX_BITS:
        raise ValueError("power too large")
    return _check_size(a ** b)


def _est_terms(node, limit=MAX_EXPAND_TERMS):
    if isinstance(node, sp.Add):
        total = 0
        for arg in node.args:
            total += _est_terms(arg, limit)
            if total > limit:
                raise ValueError("expansion produces too many terms")
        return total
    if isinstance(node, sp.Mul):
        prod = 1
        for arg in node.args:
            prod *= _est_terms(arg, limit)
            if prod > limit:
                raise ValueError("expansion produces too many terms")
        return prod
    if isinstance(node, sp.Pow) and isinstance(node.exp, (int, sp.Integer)):
        exp = int(node.exp)
        if isinstance(node.base, sp.Add) and abs(exp) > 20:
            raise ValueError("polynomial expansion degree too large")
        if _max_bits(node.base) * abs(exp) > MAX_BITS:
            raise ValueError("power too large")
        if exp >= 0:
            k = _est_terms(node.base, limit)
            if k > 1 and exp > 0:
                est = math.comb(exp + k - 1, k - 1)
                if est > limit:
                    raise ValueError("expansion produces too many terms")
                return est
        return 1
    return 1


def _expand(expr):
    if not isinstance(expr, sp.Basic):
        raise ValueError("expand requires a mathematical expression")
    _check_size(expr)
    if sp.count_ops(expr) > 200:
        raise ValueError("expression too complex to expand")
    _est_terms(expr, MAX_EXPAND_TERMS)
    return _check_size(sp.expand(expr))


def _symbol(name):
    if not isinstance(name, str) or not re.fullmatch(r"[a-zA-Z][a-zA-Z0-9]{0,30}", name):
        raise ValueError("invalid symbol")
    return sp.Symbol(name)


def _product_text(a, n, negative):
    if not isinstance(a, (int, sp.Integer)) or not isinstance(n, (int, sp.Integer)) or not 1 <= n <= 100:
        raise ValueError("invalid product length")
    return sp.Symbol(r"\times ".join([f"(-{a})" if negative else str(a)] * int(n)))


def _rational(p, q=1):
    if not all(isinstance(v, (int, float, sp.Number)) for v in (p, q)):
        raise ValueError("Rational requires numbers")
    return sp.Rational(p, q)


COMMON = dict(abs=abs, min=min, max=max, Rational=_rational, pow=_power)
WHERE = dict(COMMON, gcd=math.gcd, len=len, int=int, float=float, bool=bool,
             str=str, sum=sum, all=all, any=any, set=set, tuple=tuple, list=list,
             sorted=sorted, round=round)
MATH = dict(COMMON, **FUNCTIONS, Symbol=_symbol, product_text=_product_text)
MATH.update({k: getattr(sp, k) for k in
             "Mod ceiling floor Eq Ne sign Piecewise And cosh sinh atan asin acos Min Max".split()})
MATH["expand"] = _expand
BINARY = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul,
          ast.Div: operator.truediv, ast.FloorDiv: operator.floordiv, ast.Mod: operator.mod,
          ast.Pow: _power, ast.BitAnd: operator.and_}
COMPARE = {ast.Eq: operator.eq, ast.NotEq: operator.ne, ast.Lt: operator.lt,
           ast.LtE: operator.le, ast.Gt: operator.gt, ast.GtE: operator.ge,
           ast.In: lambda a, b: a in b, ast.NotIn: lambda a, b: a not in b}
UNARY = {ast.USub: operator.neg, ast.UAdd: operator.pos, ast.Not: operator.not_}
SEQUENCES = {ast.List: list, ast.Tuple: tuple, ast.Set: set}
ALLOWED = (ast.Expression, ast.Name, ast.Load, ast.Constant, ast.BinOp, ast.UnaryOp,
           ast.BoolOp, ast.And, ast.Or, ast.IfExp, ast.Compare, ast.Call, ast.Subscript,
           *BINARY, *COMPARE, *UNARY, *SEQUENCES)


@lru_cache(maxsize=8192)
def parse(source, symbolic=True):
    if len(source) > 2000 or "__" in source or not source.isascii():
        raise ValueError("unsafe or oversized expression")
    try:
        tree = ast.parse(source.strip(), mode="eval")
    except (SyntaxError, RecursionError) as exc:
        raise ValueError("invalid expression") from exc
    for i, node in enumerate(ast.walk(tree)):
        if i > 512 or type(node) not in ALLOWED:
            raise ValueError(f"forbidden syntax: {type(node).__name__}")
        if isinstance(node, ast.Name) and node.id.startswith("_"):
            raise ValueError("private names are forbidden")
        if isinstance(node, ast.Call):
            if not symbolic and (not isinstance(node.func, ast.Name) or node.func.id not in WHERE):
                raise ValueError("unsupported where function")
            if not isinstance(node.func, (ast.Name, ast.Subscript)) or node.keywords:
                raise ValueError("invalid function call")
        if isinstance(node, ast.Constant):
            v = node.value
            if type(v) not in (str, int, float, bool) or len(str(v)) > 100:
                raise ValueError("unsupported literal")
    return tree.body


def _is_math_arg(arg):
    if isinstance(arg, (int, float, bool, sp.Basic)):
        return True
    if isinstance(arg, (tuple, list)):
        return all(_is_math_arg(item) for item in arg)
    return False


def _run(node, env, symbolic):
    def run(child):
        return _run(child, env, symbolic)

    kind = type(node)
    if kind is ast.Constant:
        v = node.value
        if symbolic and type(v) in (int, float):
            return sp.Integer(v) if type(v) is int else sp.Float(v)
        return v
    if kind is ast.Name:
        name = node.id
        if name in env:
            return env[name]
        if symbolic:
            if name in SYM:
                return SYM[name]
            if name in CONSTANTS:
                return CONSTANTS[name]
            if len(name) == 1:
                return _symbol(name)
        raise ValueError(f"unknown variable {name}")
    if kind is ast.Call:
        registry = MATH if symbolic else WHERE
        if isinstance(node.func, ast.Name) and node.func.id in registry:
            fn = registry[node.func.id]
        else:
            fn = run(node.func)
            if not any(fn is f for f in FUNCTIONS.values()) and not isinstance(fn, sp.Lambda):
                raise ValueError("unsupported function")
        args = [run(arg) for arg in node.args]
        if symbolic and fn is not _symbol and not all(_is_math_arg(arg) for arg in args):
            raise ValueError("expected mathematical arguments")
        return _check_size(fn(*args))
    if kind is ast.Subscript:
        seq, idx = run(node.value), run(node.slice)
        if not isinstance(seq, (list, tuple, str)) or not isinstance(idx, (int, sp.Integer)):
            raise ValueError("invalid index")
        return seq[int(idx)]
    if kind in SEQUENCES:
        return SEQUENCES[kind](map(run, node.elts))
    if kind is ast.BinOp:
        a, b = run(node.left), run(node.right)
        if isinstance(a, (str, tuple, list, dict)) or isinstance(b, (str, tuple, list, dict)):
            raise ValueError("arithmetic requires numbers")
        if (isinstance(a, set) or isinstance(b, set)) and (symbolic or type(node.op) is not ast.BitAnd):
            raise ValueError("arithmetic requires numbers")
        if type(node.op) is ast.Mult and not isinstance(a, (bool, set)) and not isinstance(b, (bool, set)):
            if _max_bits(a) + _max_bits(b) > MAX_BITS:
                raise ValueError("multiplication too large")
        return _check_size(BINARY[type(node.op)](a, b))
    if kind is ast.UnaryOp:
        return UNARY[type(node.op)](run(node.operand))
    if kind is ast.Compare:
        a = run(node.left)
        for op, expr in zip(node.ops, node.comparators):
            b = run(expr)
            result = COMPARE[type(op)](a, b)
            if not result:
                return result
            a = b
        return result
    if kind is ast.BoolOp:
        for child in node.values:
            value = run(child)
            if bool(value) == isinstance(node.op, ast.Or):
                break
        return value
    if kind is ast.IfExp:
        return run(node.body if run(node.test) else node.orelse)
    raise ValueError("invalid expression")


def safe_where(source, env):
    return bool(_run(parse(source, False), env, False))


def ev(e, env):
    if type(e) is int:
        return _check_size(sp.Integer(e))
    if type(e) is float:
        return sp.Float(e)
    if not isinstance(e, str):
        raise ValueError("expected an expression")
    value = _run(parse(e), env, True)
    return _check_size(sp.Integer(value) if type(value) is int else value)
