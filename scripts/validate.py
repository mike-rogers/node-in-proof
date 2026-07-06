#!/usr/bin/env python3
"""Validate /content: JSON Schema conformance, referential integrity,
requires-subgraph acyclicity, exercises weight sums, and per-node invariant-5
minimums (checkpoints/tiers/problem counts). Exits non-zero on any violation.

Never writes `verified` -- that's scripts/verify_problems.py's job, in CI only.
"""
import json
import sys
from pathlib import Path

import jsonschema

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
SCHEMA_DIR = CONTENT / "schema"

EPSILON = 1e-6
FULL_ASSESS_TYPES = {"math", "concept", "capstone"}
LIGHT_ASSESS_TYPES = {"evidence", "postulate", "deadend"}


def load_json(path):
    with open(path) as f:
        return json.load(f)


def load_schema(name):
    return load_json(SCHEMA_DIR / name)


def validate_schema(instance, schema, errors, label):
    validator_cls = jsonschema.validators.validator_for(schema)
    validator_cls.check_schema(schema)
    validator = validator_cls(schema)
    for err in validator.iter_errors(instance):
        errors.append(f"{label}: {err.message} (path: {list(err.path)})")


def check_dupes(items, label, errors):
    seen = set()
    for it in items:
        if it["id"] in seen:
            errors.append(f"duplicate {label} id: {it['id']}")
        seen.add(it["id"])


def find_cycles(node_ids, requires_edges):
    adjacency = {}
    for e in requires_edges:
        adjacency.setdefault(e["from"], []).append(e["to"])

    WHITE, GRAY, BLACK = 0, 1, 2
    color = {nid: WHITE for nid in node_ids}
    cycles = []

    def dfs(u, stack):
        color[u] = GRAY
        stack.append(u)
        for v in adjacency.get(u, []):
            if color.get(v, WHITE) == GRAY:
                cycles.append(stack[stack.index(v):] + [v])
            elif color.get(v, WHITE) == WHITE:
                dfs(v, stack)
        stack.pop()
        color[u] = BLACK

    for nid in node_ids:
        if color[nid] == WHITE:
            dfs(nid, [])

    return cycles


def main():
    errors = []

    node_schema = load_schema("node.schema.json")
    edge_schema = load_schema("edge.schema.json")
    person_schema = load_schema("person.schema.json")
    codex_schema = load_schema("codex.schema.json")
    misconception_schema = load_schema("misconception.schema.json")
    problem_schema = load_schema("problem.schema.json")

    nodes, edges, people, codex_entries, misconceptions, problems = [], [], [], [], [], []

    for path in sorted((CONTENT / "nodes").glob("*.json")):
        for n in load_json(path):
            validate_schema(n, node_schema, errors, f"node {n.get('id', '?')} ({path.name})")
            nodes.append(n)

    edges_path = CONTENT / "edges.json"
    if edges_path.exists():
        for e in load_json(edges_path):
            validate_schema(e, edge_schema, errors, f"edge {e.get('from', '?')}->{e.get('to', '?')}")
            edges.append(e)

    people_path = CONTENT / "people.json"
    if people_path.exists():
        for p in load_json(people_path):
            validate_schema(p, person_schema, errors, f"person {p.get('id', '?')}")
            people.append(p)

    codex_dir = CONTENT / "codex"
    if codex_dir.exists():
        for path in sorted(codex_dir.glob("*.json")):
            for c in load_json(path):
                validate_schema(c, codex_schema, errors, f"codex {c.get('id', '?')}")
                codex_entries.append(c)

    misc_path = CONTENT / "misconceptions.json"
    if misc_path.exists():
        for m in load_json(misc_path):
            validate_schema(m, misconception_schema, errors, f"misconception {m.get('id', '?')}")
            misconceptions.append(m)

    problems_dir = CONTENT / "problems"
    if problems_dir.exists():
        for path in sorted(problems_dir.glob("**/*.json")):
            for p in load_json(path):
                validate_schema(p, problem_schema, errors, f"problem {p.get('id', '?')} ({path.name})")
                problems.append(p)

    if errors:
        # referential/structural checks below assume schema-valid shapes
        print_errors(errors)
        sys.exit(1)

    check_dupes(nodes, "node", errors)
    check_dupes(problems, "problem", errors)
    check_dupes(misconceptions, "misconception", errors)
    check_dupes(people, "person", errors)
    check_dupes(codex_entries, "codex", errors)

    node_ids = {n["id"] for n in nodes}
    person_ids = {p["id"] for p in people}
    codex_ids = {c["id"] for c in codex_entries}
    misconception_ids = {m["id"] for m in misconceptions}

    for e in edges:
        if e["from"] not in node_ids:
            errors.append(f"edge references unknown node (from): {e['from']}")
        if e["to"] not in node_ids:
            errors.append(f"edge references unknown node (to): {e['to']}")

    for n in nodes:
        for kid in n.get("killedBy", []):
            if kid not in node_ids and kid not in codex_ids:
                errors.append(f"node {n['id']}: killedBy references unknown id: {kid}")

    for c in codex_entries:
        for pid in c["cast"]:
            if pid not in person_ids:
                errors.append(f"codex {c['id']}: cast references unknown person: {pid}")
        for nid in c.get("refs", {}).get("nodes", []):
            if nid not in node_ids:
                errors.append(f"codex {c['id']}: refs.nodes references unknown node: {nid}")
        for (a, b) in c.get("refs", {}).get("edges", []):
            if not any(e["from"] == a and e["to"] == b for e in edges):
                errors.append(f"codex {c['id']}: refs.edges references unknown edge: {a}->{b}")

    for m in misconceptions:
        if m["nodeId"] not in node_ids:
            errors.append(f"misconception {m['id']}: nodeId references unknown node: {m['nodeId']}")

    problems_by_node = {}
    for p in problems:
        if p["primaryNode"] not in node_ids:
            errors.append(f"problem {p['id']}: primaryNode references unknown node: {p['primaryNode']}")

        weight_sum = sum(p["exercises"].values())
        if abs(weight_sum - 1.0) > EPSILON:
            errors.append(f"problem {p['id']}: exercises weights sum to {weight_sum}, expected 1.0")
        for nid in p["exercises"]:
            if nid not in node_ids:
                errors.append(f"problem {p['id']}: exercises references unknown node: {nid}")

        step_ids = {s["id"] for s in p["solution"]}
        for step in p["solution"]:
            attribution = step.get("nodeAttribution")
            if attribution and attribution not in node_ids:
                errors.append(f"problem {p['id']}: step {step['id']} nodeAttribution references unknown node: {attribution}")

        if p["kind"] == "concept-mcq":
            choices = p.get("choices", [])
            correct = [c for c in choices if c["correct"]]
            if len(correct) != 1:
                errors.append(f"problem {p['id']}: concept-mcq must have exactly one correct choice, found {len(correct)}")
            for c in choices:
                if not c["correct"]:
                    mid = c.get("misconceptionId")
                    if not mid:
                        errors.append(f"problem {p['id']}: distractor '{c['latex']}' missing misconceptionId")
                    elif mid not in misconception_ids:
                        errors.append(f"problem {p['id']}: distractor references unknown misconception: {mid}")

        if p["kind"] == "find-the-error":
            pe = p.get("plantedError")
            if pe and pe["stepId"] not in step_ids:
                errors.append(f"problem {p['id']}: plantedError.stepId references unknown step: {pe['stepId']}")

        problems_by_node.setdefault(p["primaryNode"], []).append(p)

    requires_edges = [e for e in edges if e["kind"] == "requires"]
    for cyc in find_cycles(node_ids, requires_edges):
        errors.append(f"cycle detected in requires subgraph: {' -> '.join(cyc)}")

    for n in nodes:
        nid = n["id"]
        node_problems = problems_by_node.get(nid, [])
        n_checkpoints = len(n.get("checkpoints", []))
        if n["type"] in FULL_ASSESS_TYPES:
            if n_checkpoints < 1:
                errors.append(f"node {nid}: needs >=1 checkpoint (has {n_checkpoints})")
            if "tiers" not in n:
                errors.append(f"node {nid}: needs tier descriptions (tiers.t1/t2/t3)")
            t1 = [p for p in node_problems if p["tier"] == 1 and p["kind"] == "concept-mcq"]
            if len(t1) < 3:
                errors.append(f"node {nid}: needs >=3 T1 concept-mcq problems (has {len(t1)})")
            t2 = [p for p in node_problems if p["tier"] == 2 and p["kind"] == "faded-worked"]
            if len(t2) < 2:
                errors.append(f"node {nid}: needs >=2 T2 faded-worked problems (has {len(t2)})")
        elif n["type"] in LIGHT_ASSESS_TYPES:
            # interpretation: "light conceptual checks" == checkpoints. Flag for
            # human confirmation once vertical-1 content (with real
            # evidence/postulate/deadend nodes) lands -- see M0 plan notes.
            if n_checkpoints < 2:
                errors.append(f"node {nid}: dead end/evidence/postulate needs >=2 light conceptual checks (has {n_checkpoints} checkpoints)")

    if errors:
        print_errors(errors)
        sys.exit(1)

    print(
        f"validate.py: OK -- {len(nodes)} nodes, {len(edges)} edges, "
        f"{len(problems)} problems, {len(misconceptions)} misconceptions."
    )


def print_errors(errors):
    print(f"validate.py: {len(errors)} error(s):", file=sys.stderr)
    for e in errors:
        print(f"  - {e}", file=sys.stderr)


if __name__ == "__main__":
    main()
