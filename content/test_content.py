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
GOLDEN_COUNTS = dict(strands=19, topics=101, concepts=468, skills=605, atomicSkills=464,
                     lessons=559, templates=2523, combos=136, exams=51, quizzes=8)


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
        self.assertEqual(len(ids["nodes"]), GOLDEN_COUNTS["concepts"] + GOLDEN_COUNTS["skills"])
        for group, key, value in (("nodes", "req", ["missing"]), ("nodes", "topic", "missing"),
                                  ("nodes", "req", [c["nodes"][0]["id"]]), ("nodes", "lv", -1),
                                  ("combos", "uses", ["missing"]),
                                  ("exams", "topics", ["missing"]), ("quizzes", "items", ["missing"])):
            bad = copy.deepcopy(c)
            bad[group][0][key] = value
            with self.subTest(group=group, key=key), self.assertRaises(schema.Invalid):
                schema.validate_curriculum(bad)

    def test_kind_and_auto(self):
        c = schema.read(ROOT / "curriculum.json")
        index = {n["id"]: i for i, n in enumerate(c["nodes"])}
        concept = next(n["id"] for n in c["nodes"] if n["kind"] == "concept")

        def rejects(path, change):
            bad = copy.deepcopy(c)
            change(bad, {k: bad["nodes"][i] for k, i in index.items()})
            with self.assertRaises(schema.Invalid) as caught:
                schema.validate_curriculum(bad)
            self.assertTrue(caught.exception.path.endswith(path), caught.exception)

        for version in (1, 3, "2", True, 2.0):
            with self.subTest(version=version):
                rejects("version", lambda bad, n: bad.update(version=version))
        rejects("basics", lambda bad, n: bad.update(basics=[]))
        for kind in ("basic", None, []):
            with self.subTest(kind=kind):
                rejects(".kind", lambda bad, n: n["a_sqrt"].update(kind=kind))
        rejects(".kind", lambda bad, n: n["a_sqrt"].pop("kind"))
        rejects(".auto", lambda bad, n: n["a_sqrt"].pop("auto"))
        for auto in (None, {"secs": 4}):
            rejects(".auto", lambda bad, n: n[concept].update(auto=auto))
        rejects(".auto.secs", lambda bad, n: n["a_sqrt"]["auto"].pop("secs"))
        rejects(".auto.extra", lambda bad, n: n["a_sqrt"]["auto"].update(extra=1))
        for key, values in dict(
            secs=(0, -1, "4", True, None, float("inf"), float("nan")),
            qs=([], "a_sq_2.1", [1]),
            grid=([], [1], [1, 2, 3], [0, 1], [1, -2], [1.5, 2], [True, 1], "12", None),
            probe=(None, 0, "false"),
        ).items():
            for value in values:
                with self.subTest(key=key, value=value):
                    rejects(".auto." + key, lambda bad, n: n["a_sq_2"]["auto"].update({key: value}))
        for value in ("missing", None, ["a_sqrt"]):
            with self.subTest(group=value):
                rejects(".auto.group", lambda bad, n: n["a_sq_2"]["auto"].update(group=value))
        for links in ({"a_sqrt": "a_sqrt"}, {"a_sqrt": "a_sq_2"},
                      {"a_sqrt": "a_sq_2", "a_sq_2": "a_sq_3", "a_sq_3": "a_sqrt"}):
            with self.subTest(links=links), self.assertRaisesRegex(schema.Invalid, "auto.group cycle"):
                bad = copy.deepcopy(c)
                for k, group in links.items():
                    bad["nodes"][index[k]]["auto"]["group"] = group
                schema.validate_curriculum(bad)
        c["nodes"][index["a_sqrt"]]["auto"].update(qs=None, grid=[1, 1], probe=True)
        schema.validate_curriculum(c)
        # auto.fact validation, mutual exclusivity with auto.trick, and "geo" trick set
        bad_both = copy.deepcopy(c)
        bad_both["nodes"][index["a_ns_pow2"]]["auto"]["trick"] = {"set": "pow", "ex": "2^5=32"}
        with self.assertRaisesRegex(schema.Invalid, "both a trick and a fact"):
            schema.validate_curriculum(bad_both)
        bad_fact = copy.deepcopy(c)
        bad_fact["nodes"][index["a_ns_pow2"]]["auto"]["fact"] = {"set": "bogus", "ex": "2^5=32"}
        with self.assertRaises(schema.Invalid):
            schema.validate_curriculum(bad_fact)
        self.assertEqual(c["nodes"][index["d_ns_pyth_scaled"]]["auto"]["trick"]["set"], "geo")
        self.assertEqual(c["nodes"][index["a_ns_pow2"]]["auto"]["fact"]["set"], "pow")

    def test_atomic_facts(self):
        c = schema.read(ROOT / "curriculum.json")
        nodes = {n["id"]: n for n in c["nodes"]}
        expected = {}

        def fact(k, group, grid, *questions):
            expected[k] = group, grid, {"$" + prompt + "$": str(ans) for prompt, ans in questions}

        for x in range(10):
            for y in range(10):
                # Coordinates are positive even when the operand is zero.
                grid = [x + 1, y + 1]
                if x <= y:
                    fact(f"a_add_{x}p{y}", "a_add", grid, (f"{x} + {y}", x + y), (f"{y} + {x}", x + y))
                fact(f"a_sub_{x+y}m{y}", "a_sub", grid, (f"{x+y} - {y}", x))
        for x in range(1, 13):
            for y in range(x, 13):
                fact(f"a_mul_{x}x{y}", "a_mulfact", [x, y],
                     (rf"{x} \times {y}", x*y), (rf"{y} \times {x}", x*y))
                fact(f"a_div_{x}x{y}", "a_divfact", [x, y],
                     (rf"{x*y} \div {x}", y), (rf"{x*y} \div {y}", x))
        for x in range(1, 26):
            fact(f"a_sq_{x}", "a_sqrt", [1, x], (f"{x}^2", x*x), (rf"\sqrt{{{x*x}}}", x))
        for x in range(1, 13):
            fact(f"a_cube_{x}", "a_ns_cubes", [1, x], (f"{x}^3", x**3), (rf"\sqrt[3]{{{x**3}}}", x))
        for base, last in [(2, 16), (3, 6), (4, 5), (5, 5), (6, 4)]:
            for n in range(0 if base == 2 else 2, last + 1):
                # Forward questions for exponents 2 and 3 already belong to squares and cubes.
                ways = [(f"{base}^n = {base**n}", n)]
                if n not in (2, 3):
                    ways.append((f"{base}^{{{n}}}", base**n))
                fact(f"a_pow{base}_{n}", "a_ns_pow2" if base == 2 else "a_ns_pow35",
                     [1, n + 1 if base == 2 else base*10 + n], *ways)
        triples = [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25),
                   (20, 21, 29), (9, 40, 41), (12, 35, 37), (11, 60, 61)]
        for i, (a, b, c) in enumerate(triples, 1):
            self.assertEqual(a*a + b*b, c*c)
            fact(f"d_pyth_{a}_{b}_{c}", "d_ns_pyth_prim", [1, i],
                 (rf"{a}^2 + {b}^2 = x^2,\quad x>0", c), (rf"{a}^2 + x^2 = {c}^2,\quad x>0", b), (rf"x^2 + {b}^2 = {c}^2,\quad x>0", a))
        sine = [0, "1/2", "sqrt(2)/2", "sqrt(3)/2", 1]
        for row, (fn, values) in enumerate([("sin", sine), ("cos", sine[::-1]), ("tan", [0, "sqrt(3)/3", 1, "sqrt(3)"])]):
            for col, (deg, divisor, ans) in enumerate(zip([0, 30, 45, 60, 90], [None, 6, 4, 3, 2], values)):
                ways = [(rf"\{fn} {deg}^\circ", ans)]
                if divisor:
                    ways.append((rf"\{fn} \frac{{\pi}}{{{divisor}}}", ans))
                fact(f"d_{fn}_{deg}", "d_special", [1, row*5 + col + 1], *ways)
        import math
        for row, deg in enumerate([90,120,135,150,180,210,225,240,270,300,315,330], 2):
            for col, fn in enumerate(["sin","cos","tan"], 1):
                if deg == 90 and fn != "tan":
                    continue
                k = f"d_{fn}_{deg}"
                expected[k] = "d_special", [row,col], None
                qs = schema.read(ROOT / f"questions/{k}.json")["questions"]
                self.assertEqual(len(qs), 2)
                for q in qs:
                    if fn == "tan" and deg in (90,270):
                        self.assertEqual(q["right"], "tidak terdefinisi")
                    else:
                        self.assertAlmostEqual(float(dsl.ev(q["ans"], {})), getattr(math,fn)(math.radians(deg)))
        for row in range(1, 5):
            for col, fn in enumerate(["sin","cos","tan"], 1):
                k = f"d_sign_{fn}_{row}"
                expected[k] = "d_quad_sign", [row,col], None
                q, = schema.read(ROOT / f"questions/{k}.json")["questions"]
                positive = row == 1 or (row,fn) in [(2,"sin"),(3,"tan"),(4,"cos")]
                self.assertEqual(q["right"], "Positif" if positive else "Negatif")
        for b, numerators in [(2, [1]), (4, [1, 3]), (5, [1, 2, 3, 4]), (8, [1, 3, 5, 7]),
                              (10, [1]), (20, [1]), (25, [1]), (50, [1])]:
            for a in numerators:
                k = f"a_frac_dec_{a}_{b}"
                expected[k] = "a_ns_frac_dec", [1, b*10 + a], None
                qs = schema.read(ROOT / f"questions/{k}.json")["questions"]
                self.assertEqual([q["form"] for q in qs], ["decimal", "lowest"])
                for q in qs:
                    self.assertEqual(q["params"], dict(a=[a], b=[b]))
                    self.assertEqual(q["ans"], "Rational(a,b)")

        self.assertEqual({k for k, n in nodes.items() if n.get("auto", {}).get("group")}, set(expected))
        prompts, cells = set(), set()
        for k, (group, grid, facts) in expected.items():
            with self.subTest(fact=k):
                auto = nodes[k]["auto"]
                self.assertEqual((auto["group"], auto["grid"], auto["probe"]), (group, grid, False))
                self.assertIn(group, nodes[k]["req"])
                self.assertNotIn((group, *grid), cells)
                cells.add((group, *grid))
                questions = schema.read(ROOT / f"questions/{k}.json")["questions"]
                if facts is not None:
                    self.assertEqual({q["prompt"]: q["ans"] for q in questions}, facts)
                    self.assertEqual(len(questions), len(facts))
                for q in questions:
                    if q["kind"] == "input":
                        self.assertNotIn(q["ans"], q["bad"])
                for q in schema.read(build.PUBLIC / f"q/{k}.json"):
                    self.assertEqual(q["kind"], "mc" if k.startswith("d_sign_") or k in ("d_tan_90","d_tan_270") else "input")
                    self.assertEqual(len(q["v"]), 1)
                    v = q["v"][0]
                    if q["kind"] == "input":
                        self.assertEqual(len(v["a"]), 1)
                    self.assertNotIn(v["p"], prompts)
                    prompts.add(v["p"])

    def test_public_graph(self):
        c = schema.read(ROOT / "curriculum.json")
        sources = {n["id"]: n for n in c["nodes"]}
        nodes = schema.read(build.PUBLIC / "graph.json")["nodes"]
        self.assertEqual({n["id"] for n in nodes}, set(sources))
        macros = {k for k, n in sources.items() if n["kind"] == "skill" and "group" not in n["auto"]}
        self.assertEqual(len(macros), 141)
        for n in nodes:
            with self.subTest(node=n["id"]):
                source = sources[n["id"]]
                self.assertEqual(n["kind"], source["kind"])
                self.assertNotIn("basic", n)
                self.assertEqual("auto" in n, n["kind"] == "skill")
                linked = set(n.get("drill", []))
                if "auto" in n:
                    auto = n["auto"]
                    self.assertLessEqual(auto.keys(), {"q", "s", "u", "group", "grid", "probe", "trick", "fact"})
                    self.assertEqual(auto["s"], source["auto"]["secs"])
                    self.assertTrue(set(auto["q"]) <= {q[0] for q in n["qs"]} and auto["q"])
                    self.assertLessEqual(set(auto.get("u", {})), set(auto["q"]))
                    linked.update(*auto.get("u", {}).values())
                    for key in ("group", "grid", "probe", "trick", "fact"):
                        self.assertEqual(auto.get(key), source["auto"].get(key))
                self.assertLessEqual(linked, macros - {n["id"]})
                self.assertEqual(n.get("les") == 1, (ROOT / f"lessons/{n['id']}.json").exists())

    def test_macro_micro_skills(self):
        # Atomic facts must not appear among another node's drills, even if a step is tagged with one.
        source = schema.Sources(only=["a_sqrt", "a_sq_2", "b_rad_sq"])
        self.assertEqual(source.errors, [])
        source.curriculum["nodes"] = [dict(n, req=[]) for n in source.curriculum["nodes"] if n["id"] in source.questions]
        for group in ("combos", "exams"):
            source.curriculum[group] = []
        source.questions["b_rad_sq"][0]["steps"][0]["skill"] = "a_sq_2"
        result = {n["id"]: n for n in build.graph(source, build.compile_sources(source))["nodes"]}
        self.assertEqual(result["b_rad_sq"]["drill"], ["a_sqrt"])
        self.assertEqual(result["b_rad_sq"]["auto"], dict(q=["b_rad_sq.1"], s=5, u={"b_rad_sq.1": ["a_sqrt"]}))
        self.assertEqual(result["a_sq_2"]["auto"],
                         dict(q=["a_sq_2.1", "a_sq_2.2"], s=3, group="a_sqrt", grid=[1, 2], probe=False))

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

    def test_soft_subset_validation(self):
        c = schema.read(ROOT / "curriculum.json")
        index = {n["id"]: i for i, n in enumerate(c["nodes"])}
        # Strict valid subset of req is accepted
        ok = copy.deepcopy(c)
        target = ok["nodes"][index["i_ftc1_chain"]]
        target["soft"] = [target["req"][0]]
        schema.validate_curriculum(ok)
        # Empty soft list is accepted
        target["soft"] = []
        schema.validate_curriculum(ok)
        # Unknown ID not in req is rejected
        for bad_soft in (["missing"], ["a_add"], [target["req"][0], target["req"][0]]):
            bad = copy.deepcopy(c)
            bad["nodes"][index["i_ftc1_chain"]]["soft"] = bad_soft
            with self.subTest(soft=bad_soft), self.assertRaises(schema.Invalid) as caught:
                schema.validate_curriculum(bad)
            self.assertTrue(caught.exception.path.endswith(".soft") or ".soft[" in caught.exception.path,
                            caught.exception)

    def test_bad_passed_validation_and_compilation(self):
        skills = {"t_chain", "i_ftc1", "t_pow"}
        q = dict(
            kind="input",
            prompt="Hitung #a#x",
            ans="a*x",
            params={"a": [2]},
            bad={
                "x": ["t_chain", "Kurang faktor #a#.", ["i_ftc1"]],
                "a": ["t_pow", None, ["i_ftc1", "t_chain"]],
                "a+x": ["t_chain", "Pesan singkat."],
                "0": "t_pow",
            },
        )
        schema.validate_question(q, skills)
        compiled = dsl.compile_question("test", q)
        bad = compiled["v"][0]["bad"]
        self.assertEqual(bad, [
            ["x", "t_chain", "Kurang faktor 2.", ["i_ftc1"]],
            ["2", "t_pow", "", ["i_ftc1", "t_chain"]],
            ["x + 2", "t_chain", "Pesan singkat."],
            ["0", "t_pow"],
        ])
        for bad_rule in (
            ["t_chain", "msg", ["missing"]],
            ["t_chain", "msg", ["i_ftc1", "i_ftc1"]],
            ["t_chain", "msg", "i_ftc1"],
            ["t_chain", "msg", ["i_ftc1"], "extra"],
        ):
            with self.subTest(bad_rule=bad_rule), self.assertRaises(schema.Invalid):
                schema.validate_question(dict(kind="input", prompt="x", ans="1", bad={"0": bad_rule}), skills)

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
        self.assertEqual(result["version"], 2)
        missing = result["coverage"]["missingLessons"]
        self.assertEqual(len(missing), 50)
        atomic = {n["id"] for n in schema.read(ROOT / "curriculum.json")["nodes"] if n.get("auto", {}).get("group")}
        self.assertTrue(atomic.isdisjoint(missing))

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
