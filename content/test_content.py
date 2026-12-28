"""Run with python -m unittest discover content."""
import copy
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import build
import dsl
import figs
import generators
import schema
from studio_cli import preview

ROOT = dsl.ROOT
GOLDEN_COUNTS = dict(strands=11, topics=73, skills=470, lessons=420, templates=1187,
                     combos=84, exams=51, quizzes=8, basics=50)


def cli(*args, data=None):
    result = subprocess.run([sys.executable, str(ROOT / "studio_cli.py"), *args],
                            input=json.dumps(data).encode(), capture_output=True, check=True)
    return json.loads(result.stdout)


class Expressions(unittest.TestCase):
    def test_forbidden_syntax(self):
        for expr in ("__import__('os').system('echo pwned')", "().__class__.__bases__",
                     "a.real", "(lambda x: x)(1)", "1+" * 1001 + "1", "a__b", "import os",
                     "open('content')", "getattr(1,'real')", "[x for x in y]", "2**1000000",
                     "pow(9, 1000000)", "globals()", "False and (1).real"):
            for fn in (dsl.safe_where, dsl.ev):
                with self.subTest(expr=expr, fn=fn.__name__), self.assertRaises(ValueError):
                    fn(expr, {"a": 3})

    def test_filters(self):
        self.assertTrue(dsl.safe_where("gcd(a,b)==1 and len({a,b})==2 and 0<a<b", dict(a=2, b=3)))
        self.assertFalse(dsl.safe_where("a and 1/a > 0", dict(a=0)))
        self.assertTrue(dsl.safe_where("sum(sorted([a, b])) == 7 and not {a} & {b}", dict(a=3, b=4)))

    def test_symbolic_pools(self):
        row = dsl.decode([{"$fn": "sin"}, {"$expr": "pi/2"}, [1, 2]])
        self.assertIsInstance(row[2], tuple)
        self.assertEqual(dsl.ev("r[0](r[1])", {"r": row}), 1)
        self.assertEqual(dsl.ev("1/2", {}), dsl.sp.Rational(1, 2))
        self.assertRaises(KeyError, dsl.decode, {"$fn": "sympify"})

    def test_first_and_deduplication(self):
        q = dict(kind="input", prompt="#r[0]#", ans="r[1]",
                 params={"r": [[1, 2], [2, 3], [3, 4]]}, first={"r": [3, 4]})
        compiled = dsl.compile_question("test", q)
        self.assertEqual(compiled["v"][0], {"p": "3", "a": ["4"]})
        self.assertEqual(compiled["space"], 3)

    def test_security_regressions_expressions_and_dsl(self):
        # REV-01: string values must never reach SymPy nsimplify(), diff(), or answer checks
        with self.assertRaises(dsl.Content):
            dsl.dec("2+3")
        with self.assertRaises(dsl.Content):
            dsl.compile_question("test", dict(kind="input", prompt="#d:a#", ans="1", params={"a": ["2+3"]}))
        with self.assertRaises(dsl.Content):
            dsl.compile_question("test", dict(kind="input", prompt="#a#", ans="1",
                                              params={"a": ["x**2+y"]}, work={"curve": "a"}))
        with self.assertRaises(dsl.Content):
            dsl.compile_question("test", dict(kind="input", prompt="#a#", ans="a", params={"a": ["2+3"]}))

        # REV-02: dict / $gen plot helpers must be blocked in params and MATH calls
        bad_gen = {"$gen": "circle", "args": {"pts": [], "v": "2+3"}}
        with self.assertRaises(dsl.Content):
            dsl.decode(bad_gen)
        with self.assertRaises(schema.Invalid):
            schema.validate_question(dict(kind="input", prompt="x", ans="1", params={"c": [bad_gen]}))
        with self.assertRaises(ValueError):
            dsl.ev("Eq(d, 0)", {"d": {"vlines": ["2+3"]}})
        with self.assertRaises(ValueError):
            dsl.ev("Eq(d, 0)", {"d": {1, 2}})

        # REV-03: Rational/Mul/expand DoS bypasses and denominator check
        with self.assertRaises(ValueError):
            dsl.ev("((Rational(2, 3)**1000)**1000)", {})
        with self.assertRaises(ValueError):
            dsl.ev("((2**1000)**16 * x)**100", {})
        with self.assertRaises(ValueError):
            dsl.ev("(2 * (2**1000)**15)**Rational(999, 2)", {})
        with self.assertRaises(ValueError):
            dsl.ev("expand((x+y+z)**25)", {})
        with self.assertRaises(ValueError):
            dsl.ev("expand((x+1)*(y+1)*(z+1)*(t+1)*(u+1)*(h+1)*(k+1)*(n+1)*(r+1)*(s+1))", {})
        with self.assertRaises(ValueError):
            dsl.ev("expand((x+y+z+t+u+v+w+p+q+r)**20)", {})
        with self.assertRaises(ValueError):
            dsl.ev("expand((x+y+z)**10 * (t+u+v)**10)", {})
        with self.assertRaises(ValueError):
            dsl.ev("expand(((2**1000)**16 + x)**20)", {})
        # Exercise ast.Mult directly: a is valid (< MAX_BITS), a*a overflows
        self.assertGreater(int(dsl.ev("(2**1000)**10", {})), 0)
        with self.assertRaises(ValueError):
            dsl.compile_question("test", dict(kind="input", prompt="x", ans="b",
                                              let={"a": "(2**1000)**10", "b": "a*a"}))
        with self.assertRaises(ValueError):
            dsl.compile_question("test", dict(kind="input", prompt="x", ans="b",
                                              let={"a": "(2**1000)**10 * x", "b": "a*a"}))
        self.assertTrue(dsl._is_terminating(1))
        self.assertTrue(dsl._is_terminating(2 ** 200 * 5 ** 200))
        self.assertFalse(dsl._is_terminating((10 ** 60) + 3))


class Validation(unittest.TestCase):
    def test_graph(self):
        c = schema.read(ROOT / "curriculum.json")
        ids = schema.validate_curriculum(c)
        self.assertEqual(len(ids["nodes"]), 470)
        for group, key, value in (("nodes", "req", ["missing"]), ("nodes", "topic", "missing"),
                                  ("nodes", "req", [c["nodes"][0]["id"]]), ("nodes", "lv", -1),
                                  ("basics", "secs", 0), ("combos", "uses", ["missing"]),
                                  ("exams", "topics", ["missing"]), ("quizzes", "items", ["missing"])):
            bad = copy.deepcopy(c)
            bad[group][0][key] = value
            with self.subTest(group=group, key=key), self.assertRaises(schema.Invalid):
                schema.validate_curriculum(bad)

    def test_invalid_templates(self):
        schema.validate_question(dict(kind="input", prompt="a", ans="1"))
        for q in (dict(kind="unknown"), dict(kind="input"), dict(kind="input", ans=[]),
                  dict(kind="mc", right="1", wrongs=[]), dict(kind="flaw", lines=["x"], wrong=1, fix="y"),
                  dict(kind="input", ans="a", steps=[{"do": "oops"}]),
                  dict(kind="input", ans="a", hints="oops"), dict(kind="input", ans="1", bad={"0": "missing"}),
                  dict(kind="input", ans="a", fig={"$gen": "missing"})):
            with self.subTest(q=q), self.assertRaises(schema.Invalid):
                schema.validate_question(dict(prompt="example", **q), {"a_add"})
        lesson = dict(skill="a_add", idea="test", ex=2)
        self.assertRaises(schema.Invalid, schema.validate_lesson, lesson, "a_add", 1)

    def test_registry(self):
        cat = generators.catalog()
        self.assertEqual({f["name"] for f in cat["figures"]}, set(generators.FIGURES))
        self.assertEqual({f["name"] for f in cat["helpers"]}, set(generators.HELPERS))
        self.assertEqual(generators.resolve_helper({"$gen": "outer_signs"}, {"k": -1}), "-+-")
        svg = generators.resolve_figure({"$gen": "rtri", "args": {"base": "<a&b>"}}, {})
        self.assertIn("&lt;a&amp;b&gt;", svg)
        self.assertRaises(KeyError, generators.resolve_figure, {"$gen": "eval"}, {})

    def test_single_owner_files(self):
        cache = ROOT / ".cache"
        cache.mkdir(exist_ok=True)
        with tempfile.TemporaryDirectory(dir=cache) as tmp:
            public = Path(tmp)
            graph = build.PUBLIC / "graph.json"
            (public / "graph.json").write_bytes(graph.read_bytes())
            for owner, files in [("x_ln_d", ["q/x_ln_d.json", "l/x_ln_d.json"]),
                                 ("m_arith1", ["q/_combo.json"]), ("x_k19_1", ["q/x_k19_1.json"])]:
                written = build.build_skill(owner, public)
                self.assertEqual(set(written), {*files, "graph.json"})
                self.assertEqual(schema.read(public / "graph.json"), schema.read(graph))
                for path in files:
                    self.assertEqual(schema.read(public / path), schema.read(build.PUBLIC / path))


class Studio(unittest.TestCase):
    def test_validate(self):
        result = cli("validate")
        self.assertTrue(result["ok"], result["errors"])
        for key, count in GOLDEN_COUNTS.items():
            self.assertEqual(result["stats"][key], count)
        self.assertEqual(result["coverage"]["totalVariants"], result["stats"]["variants"])
        self.assertEqual(len(result["coverage"]["missingLessons"]), 50)

    def test_preview(self):
        q = dict(kind="input", prompt="#a# + 1", ans="a+1", params={"a": "1..6"},
                 hints=["Try #a#"], steps=[{"do": "Add", "a": "a+1"}])
        lesson = dict(skill="a_add", idea="Add", ex=1)
        result = cli("preview", data=dict(owner="a_add", question=q, lesson=lesson, variants=2))
        self.assertTrue(result["ok"], result["errors"])
        self.assertEqual(result["lesson"]["ex"], "a_add.1")
        self.assertNotIn("st", result["question"])
        self.assertEqual(len(result["question"]["v"]), 2)
        for v in result["question"]["v"]:
            self.assertEqual(v["st"][0]["d"], "Add")
            self.assertEqual(v["st"][0]["a"], v["a"][0])
            self.assertEqual(v["hints"], ["Try " + v["p"][0]])
        q["hints"] = []
        self.assertNotIn("hints", preview(dict(owner="a_add", question=q))["question"]["v"][0])

    def test_generators(self):
        self.assertEqual(cli("generators"), generators.catalog())

    def test_invalid_owner(self):
        for command in (("build-skill", "../a_add"), ("build-skill", "con"), ("build-skill", "nul"), ("preview",)):
            result = cli(*command, data=dict(owner="A/../file"))
            self.assertFalse(result["ok"])
            self.assertIn("invalid owner", result["errors"][0])
        for reserved in ("con", "prn", "aux", "nul", "com1", "lpt9"):
            result = cli("preview", data=dict(owner=reserved, question=dict(kind="input", prompt="x", ans="1")))
            self.assertFalse(result["ok"])
            self.assertIn("invalid owner", result["errors"][0])
            c = schema.read(ROOT / "curriculum.json")
            c["nodes"][0]["id"] = reserved
            with self.assertRaises(schema.Invalid):
                schema.validate_curriculum(c)

    def test_static_svg_and_figs_escaping(self):
        # REV-06: unsafe static SVGs rejected in lesson fig, question fig, and mc.right
        bad_svg = '<svg><script>alert(1)</script></svg>'
        with self.assertRaises(schema.Invalid):
            schema.validate_lesson(dict(skill="a_add", idea="x", ex=1, fig=bad_svg), "a_add", 1)
        with self.assertRaises(schema.Invalid):
            schema.validate_question(dict(kind="input", prompt="x", ans="1", fig=bad_svg))
        with self.assertRaises(schema.Invalid):
            schema.validate_question(dict(kind="mc", prompt="x", right=bad_svg, wrongs=["1"]))
        for bad in (
            '<svg style="x:1"></svg>',
            '<svg></svg><svg></svg>',
            '<svg></svg ><img src=x></svg>',
            '<svg></svg/x><div>x</div></svg>',
            '<svgx><img src=x></svg>',
            '<svg><animateTransform attributeName=transform/></svg>',
            '<svg><animateMotion/></svg>',
        ):
            with self.subTest(bad=bad), self.assertRaises(schema.Invalid):
                schema.validate_question(dict(kind="input", prompt="x", ans="1", fig=bad))
        svg = generators.resolve_figure({"$gen": "rtri", "args": {"base": '"<a&b>\''}}, {})
        self.assertIn("&quot;&lt;a&amp;b&gt;&#x27;", svg)
        with self.assertRaises(ValueError):
            figs._lab(10, 10, "ok", anchor='middle" onload="x')
        with self.assertRaises(ValueError):
            figs._lab('10" x="', 10, "ok")


if __name__ == "__main__":
    unittest.main()
