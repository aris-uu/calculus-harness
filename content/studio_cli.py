"""JSON-only subprocess interface for the local Content Studio."""
import json
import sys

import build
import dsl
import schema
from generators import catalog


def owner_id(value):
    if not schema.valid_owner(value):
        raise ValueError("invalid owner id")
    return value


def preview(request):
    schema.fields(request, "$", "owner", "question lesson variants")
    owner = owner_id(request["owner"])
    count = request.get("variants", 3)
    if type(count) is not int or not 1 <= count <= 40:
        raise ValueError("variants must be an integer from 1 to 40")
    if "question" not in request and "lesson" not in request:
        raise ValueError("provide a question or lesson")
    result = {"ok": True, "errors": []}
    if "question" in request:
        template = request["question"]
        schema.validate_question(template)
        q = dsl.compile_question(owner, template, variants=count)
        base = q.pop("st", None)
        if base:
            for v in q["v"]:
                v["st"] = [{**common, **step} for common, step in zip(base, v["st"])]
        result["question"] = q
    if "lesson" in request:
        schema.validate_lesson(request["lesson"], owner)
        result["lesson"] = dsl.compile_lesson(request["lesson"])
    return result


def run(args):
    if args == ["generators"]:
        return catalog()
    if args == ["validate"]:
        source = schema.Sources()
        result = source.report(build.compile_sources(source))
        if source.ids:
            result["version"] = source.curriculum["version"]
        return result
    if args == ["preview"]:
        return preview(json.loads(sys.stdin.buffer.read()))
    if len(args) == 2 and args[0] == "build-skill":
        written = build.build_skill(owner_id(args[1]))
        return {"ok": True, "errors": [], "written": written}
    raise ValueError("expected validate, preview, generators, or build-skill <owner_id>")


if __name__ == "__main__":
    args = sys.argv[1:]
    try:
        response = json.dumps(run(args), ensure_ascii=False, allow_nan=False)
    except Exception as exc:
        error = {"ok": False, "errors": [str(exc) or type(exc).__name__]}
        if args[:1] == ["build-skill"]:
            error["written"] = []
        response = json.dumps(error, ensure_ascii=False)
    sys.stdout.buffer.write((response + "\n").encode("utf-8"))
