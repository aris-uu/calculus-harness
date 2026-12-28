"""Only explicitly registered functions can be selected by content."""
import inspect

from .figures import FIGURES
from .math_helpers import HELPERS


def resolve_figure(spec, env):
    if isinstance(spec, str):
        return spec
    return FIGURES[spec["$gen"]](env, **spec.get("args", {}))


def resolve_helper(spec, env):
    if not isinstance(spec, dict) or "$gen" not in spec:
        return spec
    return HELPERS[spec["$gen"]](env, **spec.get("args", {}))


def catalog():
    def describe(registry):
        return [{"name": name, "doc": inspect.getdoc(fn) or name.replace("_", " ").capitalize(),
                 "params": list(inspect.signature(fn).parameters)[1:]}
                for name, fn in sorted(registry.items())]
    return {"figures": describe(FIGURES), "helpers": describe(HELPERS)}
