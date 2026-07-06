#!/usr/bin/env python3
"""SymPy-execute every problem template's solution path across sampled param
draws (>=50), mirroring the ECF model in ARCHITECTURE.md §5.2: each step's
expr is evaluated in an environment seeded with params and updated with the
(correct, since this is authoring-time) result of every prior step. Only on
full success does a template get `verified: true`, written back to its file.
This is the ONLY place `verified` is ever set to true.
"""
import json
import random
import sys
from pathlib import Path

import sympy
from sympy import I, Symbol, sqrt, sympify

ROOT = Path(__file__).resolve().parent.parent
PROBLEMS_DIR = ROOT / "content" / "problems"

N_DRAWS = 50
MAX_RESAMPLE_ATTEMPTS = 200

X = Symbol("x")
BASE_LOCALS = {"x": X, "I": I, "sqrt": sqrt}


def sample_param(spec):
    if "set" in spec:
        return random.choice(spec["set"])
    lo = spec.get("min", -10)
    hi = spec.get("max", 10)
    return random.randint(int(lo), int(hi))


def sample_params(params_spec):
    for _ in range(MAX_RESAMPLE_ATTEMPTS):
        # sympify so arithmetic on these values stays in SymPy's type system
        # (plain Python int/int division would silently bypass the "is this
        # a well-formed SymPy result" check below).
        values = {name: sympify(sample_param(spec)) for name, spec in params_spec.items()}
        ok = True
        for spec in params_spec.values():
            constraint = spec.get("constraint")
            if constraint and not eval(constraint, {"__builtins__": {}}, dict(values)):
                ok = False
                break
        if ok:
            return values
    raise RuntimeError("could not satisfy param constraints after many attempts")


def is_well_formed(expr):
    if expr is None:
        return False
    return not expr.has(sympy.zoo, sympy.nan, sympy.oo, -sympy.oo)


def verify_template(template, errors):
    solution = template["solution"]

    if template["kind"] == "concept-mcq":
        step = solution[0]
        try:
            sympify(step["expr"], locals=dict(BASE_LOCALS))
        except Exception as exc:
            errors.append(f"{template['id']}: exact-choice step failed to parse '{step['expr']}': {exc}")
            return False
        return True

    params_spec = template["params"]
    for draw in range(N_DRAWS):
        try:
            values = sample_params(params_spec)
        except RuntimeError as exc:
            errors.append(f"{template['id']}: draw {draw}: {exc}")
            return False

        env = dict(BASE_LOCALS)
        env.update(values)

        for step in solution:
            try:
                result = sympify(step["expr"], locals=env)
            except Exception as exc:
                errors.append(
                    f"{template['id']}: draw {draw} step {step['id']}: "
                    f"failed to parse/evaluate '{step['expr']}' with {values}: {exc}"
                )
                return False

            if not is_well_formed(result):
                errors.append(
                    f"{template['id']}: draw {draw} step {step['id']}: "
                    f"ill-formed result {result} with {values}"
                )
                return False

            if step["grade"] == "numeric":
                try:
                    float(result.evalf())
                except Exception as exc:
                    errors.append(
                        f"{template['id']}: draw {draw} step {step['id']}: "
                        f"numeric grade but result doesn't evaluate to a float: {exc}"
                    )
                    return False

            env[step["id"]] = result

    return True


def main():
    if not PROBLEMS_DIR.exists():
        print("verify_problems.py: no /content/problems directory found.")
        return

    total = 0
    verified_count = 0
    errors = []

    for path in sorted(PROBLEMS_DIR.glob("**/*.json")):
        with open(path) as f:
            templates = json.load(f)

        changed = False
        for template in templates:
            total += 1
            ok = verify_template(template, errors)
            if template.get("verified") != ok:
                template["verified"] = ok
                changed = True
            if ok:
                verified_count += 1

        if changed:
            with open(path, "w") as f:
                json.dump(templates, f, indent=2)
                f.write("\n")

    if errors:
        print(f"verify_problems.py: {len(errors)} error(s):", file=sys.stderr)
        for e in errors:
            print(f"  - {e}", file=sys.stderr)
        sys.exit(1)

    print(f"verify_problems.py: OK -- {verified_count}/{total} templates verified.")


if __name__ == "__main__":
    main()
