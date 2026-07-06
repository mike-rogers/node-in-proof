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

**M0 + M1a + M1b (stages 1-3) landed.** The command contract below is real,
the app shell has real Map/node-detail UI, and vertical-1 (ARCHITECTURE.md
§10.1) now has its classical/math trunk, quantum evidence/postulate layer,
*and* formalism-equivalence trio authored. Still missing from vertical 1:
the three dead ends and the `uncertainty-principle` capstone (with its
postulate audit) — deliberately deferred together, since `exact-trajectories`'s
`killedBy` field is supposed to name the capstone, which doesn't exist yet.
Concretely:

- `/content/schema/*.schema.json` (draft 2020-12) for all six content types
  (node, edge, person, codex, misconception, problem).
- Content: 20 nodes, cluster `uncertainty-1927` for everything vertical-1-
  specific (ARCHITECTURE.md §10.1's own name for this cluster) plus
  `foundations-math` for the shared `algebra`/`calculus`/`complex-numbers`
  foundation. Stage 1's 6-node classical/math trunk, stage 2's 8-node
  quantum evidence/postulate layer (4 `evidence`, 4 `postulate` — see
  below), and stage 3's 3-node formalism-equivalence trio: `matrix-mechanics`
  and `wave-mechanics` (`math`), `same-machine` (`concept`, the equivalence
  claim). 38 edges: 33 `requires` + 5 `supports`. `de-broglie` carries a
  `modern`-basis override (`type: math`) — the basis-toggle flagship node,
  confirmed visually switching color on toggle. Stage 3 is full-assessable
  (checkpoints/tiers/3 T1/2 T2 each, same shape as stage 1): 36
  misconceptions, 60 problems, all `verified: true`. No people/codex content
  yet — drama layer is M4.
  **Judgment calls worth a human read**: from stage 2 (see that plan for
  full reasoning) — all 5 `supports` weights; the `requires`/`supports`
  direction pattern (evidence-first vs. postulate-first); `observables-only`'s
  methodological/relaxed framing; `planck-einstein-relation` scoped
  specifically to Einstein's 1905 light-quantum claim, not Planck's 1900
  blackbody quantization. From stage 3 (see that plan) — `observables-only`→
  `matrix-mechanics` (matrix mechanics as the technical realization of that
  methodological stance) and `born-rule`→`wave-mechanics` (needed to
  *interpret* a solved wavefunction, not to write the equation down);
  `same-machine`'s T2 problems are intentionally simple same-number
  "translation" exercises, not a full change-of-basis derivation.
- `scripts/validate.py`: schema validation, referential integrity, `requires`
  acyclicity, `exercises` weight sums, per-node invariant-5 minimums
  (branching correctly on evidence/postulate's lighter requirement), MCQ
  misconception coverage. Green.
- `scripts/verify_problems.py`: SymPy-executes every faded-worked solution
  path across 50 sampled param draws per template, stamps `verified: true`
  in place. Green (60/60 verified). Stage 3 included the project's first
  differentiation of a complex exponential w.r.t. two different variables
  (the `wave-mechanics` plane-wave dispersion-relation problem) — verified
  clean on the first pass, no `verify_problems.py` changes needed.
- App shell (Vite + TS strict + React): `src/model/content.ts` loads
  `/content/**` via `import.meta.glob` and ajv-validates in dev mode;
  `src/model/graph.ts` has `buildGraph`/`isAcyclic`/`topologicalSort`/`load`/
  `effectiveType`; `src/model/layout.ts` wraps `elkjs` (layered, top-down) for
  node positions; `src/model/problemPreview.ts` deterministically substitutes
  `{{param}}` placeholders in problem statements with a representative value
  for display (fixed a real bug from M0, caught during M1b-stage-1 manual
  verification). `src/ui/Map.tsx` + `DagCanvas.tsx` render the DAG (color by
  `effectiveType`, `requires` always on, `supports`/`forces` overlays behind
  checkboxes — now visually confirmed with real `supports` edges, including
  two that point "backwards" against the layout flow — postulate `load()`
  badges now visually confirmed nonzero); `src/ui/NodeDetail.tsx` has Learn/
  Checkpoints/Resources/Codex(empty)/Problems(read-only) tabs;
  `src/ui/App.tsx` is a minimal hash router (`#/`, `#/node/<id>`);
  `src/ui/Prose.tsx` renders body/statement text via `marked` +
  `marked-katex-extension` (`nonStandard: true`); `src/store/uiStore.ts` is
  Zustand's first real use (`basis`, persisted to `localStorage`).
  `npm run build` is zero-TS-error clean (large-chunk warning from
  elkjs+KaTeX, not yet code-split — fine at this scale, revisit if it grows).
- vitest: `tests/model/graph.test.ts` (acyclicity + `load` + `effectiveType`,
  real content and synthetic graphs — `load(algebra)`=18, `load(calculus)`=16
  against the current 20-node graph, hand-verified against the edge list
  before writing the assertions each of the last two stages, matched on the
  first run both times), `tests/model/content.test.ts`, `tests/model/layout.test.ts`,
  `tests/model/problemPreview.test.ts`. Green (15 tests). Component
  rendering (DagCanvas/NodeDetail/basis toggle) is verified manually via a
  headless Playwright pass, not vitest. Note for that pass: Playwright's
  `page.click("text=...")` was observed to hang waiting on a button that
  direct state reads confirmed was genuinely enabled — a locator/
  actionability quirk, not an app bug; use `getByRole(...).click({force:true})`
  instead if it recurs.

Deferred to later milestones (not yet built, don't assume they exist):
fog-of-war/unlock gating, bronze/silver standing rings, `frontier()`
(all need Dexie/`UserState`, M3), time-scrub slider (explicitly stretch),
drama pins/real codex content (M4), grading/ECF/`LatexInput`/`ProblemPlayer`
interactivity (M2). The "light conceptual checks" invariant-5 interpretation
for evidence/postulate/deadend nodes (`checkpoints.length >= 2`) is exercised
by real evidence/postulate content but still worth confirming once dead ends
land, since their "what killed this?" framing is a distinct case. Next up in
vertical 1 — the last stage: the three dead ends (`psi-as-real-wave`,
`exact-trajectories`, `heisenberg-microscope`) and the `uncertainty-principle`
capstone, landed together (deliberately not before now) because
`exact-trajectories`'s `killedBy` names the capstone, which didn't exist
until this stage could write it. The capstone PR needs the postulate audit
invariant 7 requires (list every postulate the derivation consumes:
`planck-einstein-relation`, `de-broglie`, `born-rule`, at minimum) — flag it
`PHYSICS-REVIEW` per CLAUDE.md's own instructions.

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
