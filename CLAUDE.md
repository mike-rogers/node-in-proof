# CLAUDE.md — Physics Technology Tree

You are working on a static single-page app that renders physics as an
explicit dependency graph ("technology tree"): typed nodes (math / concept /
evidence / postulate / dead end / capstone), typed edges (requires / supports /
forces), a drama layer of dated codex entries, and an assessment layer built
around error-carried-forward grading and per-node knowledge tracing.

**`ARCHITECTURE.md` is the authority.** This file is the condensed working
contract. If they ever conflict, ARCHITECTURE.md wins — and the correct move
is to propose an amendment to it, never to diverge silently. Read §2–§5 of
ARCHITECTURE.md before touching the data model, grading, or tracing code.

---

## Current state

**M0 + M1a + M1b-stage-1 landed.** The command contract below is real, the
app shell has real Map/node-detail UI, and vertical-1 (ARCHITECTURE.md
§10.1) has its classical/math trunk authored — the quantum core (evidence,
postulates, dead ends, capstone) is a separate not-yet-started stage.
Concretely:

- `/content/schema/*.schema.json` (draft 2020-12) for all six content types
  (node, edge, person, codex, misconception, problem).
- Content: 9 nodes total — M0's 3 foundational math nodes (`algebra`,
  `calculus`, `complex-numbers`, cluster `foundations-math`) plus M1b-stage-1's
  6-node vertical-1 trunk (cluster `vertical-1-uncertainty`): `probability-stddev`,
  `fourier-analysis`, `fourier-uncertainty` (all `math`), `harmonic-oscillator`,
  `superposition`, `wave-packets` (all `concept`). 12 `requires` edges (all of
  them — no `supports`/`forces` edges exist yet, since those need
  evidence/postulate nodes from the next stage), 27 misconceptions, 45
  problems (27 T1 concept-mcq + 18 T2 faded-worked), all `verified: true`, all
  fully invariant-5 compliant. No people/codex content yet — drama layer is M4.
  `fourier-uncertainty` is deliberately framed as pure Fourier-analysis math
  (no physical/quantum interpretation) — see its body and the M1b-stage-1
  plan's "one real judgment call" note; this is the load-bearing design
  decision in this batch and is worth a human read.
- `scripts/validate.py`: schema validation, referential integrity, `requires`
  acyclicity, `exercises` weight sums, per-node invariant-5 minimums, MCQ
  misconception coverage. Green.
- `scripts/verify_problems.py`: SymPy-executes every faded-worked solution
  path across 50 sampled param draws per template, stamps `verified: true` in
  place. Green (45/45 verified). No changes needed to the script itself —
  `sympify`'s default namespace already resolves `t`/`k`/`omega`/`phi`/`pi`/
  `sin`/`cos`/`exp`/`atan2`/`sqrt` as free symbols/functions.
- App shell (Vite + TS strict + React): `src/model/content.ts` loads
  `/content/**` via `import.meta.glob` and ajv-validates in dev mode;
  `src/model/graph.ts` has `buildGraph`/`isAcyclic`/`topologicalSort`/`load`/
  `effectiveType`; `src/model/layout.ts` wraps `elkjs` (layered, top-down) for
  node positions; `src/model/problemPreview.ts` deterministically substitutes
  `{{param}}` placeholders in problem statements with a representative value
  (first `set` entry, or the min/max midpoint) for display — fixes a real bug
  found via manual verification where `{{sigma}}`-style placeholders rendered
  as literal unrendered text in the read-only Problems preview (present since
  M0, only caught now). `src/ui/Map.tsx` + `DagCanvas.tsx` render the DAG
  (color by `effectiveType`, `requires` always on, `supports`/`forces`
  overlays behind checkboxes, postulate `load()` badges); `src/ui/NodeDetail.tsx`
  has Learn/Checkpoints/Resources/Codex(empty)/Problems(read-only) tabs;
  `src/ui/App.tsx` is a minimal hash router (`#/`, `#/node/<id>`);
  `src/ui/Prose.tsx` renders body/statement text via `marked` +
  `marked-katex-extension` (`nonStandard: true` — see the comment in
  Prose.tsx for why); `src/store/uiStore.ts` is Zustand's first real use
  (`basis`, persisted to `localStorage` per ARCHITECTURE.md §6.1).
  `npm run build` is zero-TS-error clean (large-chunk warning from
  elkjs+KaTeX, not yet code-split — fine at this scale, revisit if it grows).
- vitest: `tests/model/graph.test.ts` (acyclicity + `load` + `effectiveType`,
  real content and synthetic graphs), `tests/model/content.test.ts`,
  `tests/model/layout.test.ts`, `tests/model/problemPreview.test.ts`. Green
  (15 tests). Component rendering (DagCanvas/NodeDetail/basis toggle) is
  verified manually via a headless Playwright pass, not vitest.

Deferred to later milestones (not yet built, don't assume they exist):
fog-of-war/unlock gating, bronze/silver standing rings, `frontier()`
(all need Dexie/`UserState`, M3), time-scrub slider (explicitly stretch),
drama pins/real codex content (M4), grading/ECF/`LatexInput`/`ProblemPlayer`
interactivity (M2). The "light conceptual checks" invariant-5 interpretation
for evidence/postulate/deadend nodes (`checkpoints.length >= 2`), the
`supports`/`forces` overlay rendering, and postulate `load()` badges are all
still untested against real content — the next M1b stage (quantum evidence
and postulates: `youngs-double-slit`, `photoelectric-effect`,
`planck-einstein-relation`, `de-broglie`, `davisson-germer`, `born-rule`,
`scattering-counts`, `observables-only`) is the first real exercise of these
paths, and is where nearly every edge is a physics judgment call requiring
careful review — confirm then.

`npm audit` currently flags a moderate-severity `esbuild`/dev-server
advisory via the `vite@5`/`vitest@2` toolchain (dev-server-only, not a
build/runtime issue). Fixing requires a breaking `vite@8` upgrade — deferred,
flagged here so it isn't forgotten.

> Keep this section current. When you land a milestone, update it in the same
> PR. A stale "Current state" section is a bug.

## Commands (the contract — M0's job is to make these true)

```bash
npm install
npm run dev              # Vite dev server
npm run build            # static build; must succeed with zero TS errors
npm test                 # vitest: grading, ECF, tracing, graph invariants
python scripts/validate.py         # schemas, refs, acyclicity, minimums
python scripts/verify_problems.py  # SymPy-executes every solution path
```

Run `validate.py` before proposing ANY content change. Run the full set
before declaring any task done. Red CI does not merge, no exceptions.

## Hard invariants (condensed from ARCHITECTURE.md §9 — read the full list)

1. The `requires` subgraph is acyclic. Always.
2. Content IDs are immutable. Deprecate; never rename or reuse.
3. `verified: true` on a problem is written ONLY by `verify_problems.py` in
   CI. Never by hand. Never by you.
4. Don't touch `/content` and `/src/grading` in the same PR without stating
   why (content bugs and grader bugs must remain separable).
5. Every new assessable node ships: ≥1 checkpoint, tier descriptions, ≥3 T1
   problems (distractors linked to misconception ids), ≥2 T2 faded-worked
   templates. Dead ends / evidence / postulates: ≥2 light conceptual checks.
6. Every `supports` edge carries `weight` + a `note` naming the experiment or
   argument. Every `forces` edge names its codex entry if one exists.
7. Capstone PRs include a **postulate audit** in the PR description: list
   every postulate the derivation consumes; each must exist as a node with
   `supports` edges. (This rule exists because the Born rule was once
   smuggled past review. Assume you are capable of the same mistake.)
8. UserState schema changes require a Dexie migration + version bump; the
   export/import round-trip test must pass.
9. No servers, no accounts, no network dependencies at runtime. User state
   lives in IndexedDB (Dexie). localStorage only for theme/basis prefs.
10. Never inline copyrighted text. Resources link out.

## Repo map

```
/content/          nodes, edges, people, codex, misconceptions, problems, schema
/scripts/          validate.py, verify_problems.py, stats.py
/src/model/        TS types mirroring schemas; graph algorithms (load, frontier)
/src/grading/      Grader interface, SymbolicGrader (CortexJS), ECF engine
/src/tracing/      BKT, review scheduling (2→7→21→60), calibration
/src/ui/           Map, NodeDetail, ProblemPlayer, ReviewQueue, LatexInput, DagCanvas
/src/store/        Dexie tables, migrations, export/import
/tests/            vitest suites
```

## Stack decisions (already made — do not relitigate in code)

Vite + TypeScript (strict) + React + Zustand. elkjs for DAG layout over the
`requires` subgraph; hand-rolled SVG node rendering. KaTeX for display
(`throwOnError: false`, errors as inline markers). CodeMirror 6 for the LaTeX
input with depth-cycling argument colors (palette capped at 3–4 hues),
command-skeleton coloring, active brace-pair highlight, unmatched-brace lint.
CortexJS Compute Engine for symbolic grading with random-point numeric
sampling fallback. New runtime dependencies require a one-paragraph rationale
in the PR.

## Code conventions

- TS strict; no `any` without a `// justified:` comment.
- Grading and tracing code is pure and deterministic; all randomness (param
  sampling, numeric-equality probes) flows through a seeded RNG so tests can
  replay. Test ECF by injecting synthetic errors at each step and asserting
  the divergence report.
- `\frac{x}{2}`, `x/2`, and `0.5x` must all grade equal. String comparison of
  LaTeX is never grading.
- UI components read graph facts (unlocked, frontier, load) from `/src/model`
  selectors; they never recompute graph logic inline.

## Content authoring quickstart

New node checklist: id (kebab-case, forever) → type/subtype → cluster →
summary (one plain sentence) → body (orientation + shape of the argument;
resources carry depth) → tiers t1/t2/t3 in THIS node's terms → ≥1 checkpoint
(a way to verify the claim WITHOUT trusting this project) → resources →
edges with `tierRequired` → problems per invariant 5 → run both scripts.

Prose norms: postulates are visibly postulates; dead ends state `killedBy`;
drama must be true and sourced (biographies, collected papers, AIP oral
histories) — resist improving anecdotes; the codex kind `rejection` exists
for true ideas that lost their first negotiation — don't sand the friction
off those stories, the friction is the lesson.

## When to stop and ask the human

- Any change to `/content/schema/` or to ARCHITECTURE.md invariants.
- Any physics-judgment call: whether an edge is `requires` vs `supports`,
  whether something is a postulate, what killed a dead end, capstone audits.
  Tag these `PHYSICS-REVIEW` in the PR; they are reviewed by a human and/or a
  stronger model before merge. Structural validity is yours to verify;
  physical truth is not yours to assert unreviewed.
- Adding a runtime dependency; changing the grading interface; anything that
  would require a server.

## Definition of done

Code PR: tests for new logic, both scripts green, `npm run build` clean,
Current-state section updated if a milestone landed. Content PR: both
scripts green, invariant-5 minimums met, postulate audit if capstone,
`PHYSICS-REVIEW` tag if any judgment call was made.
