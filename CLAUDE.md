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

**M0 + M1a + M1b (all 4 stages) landed — vertical 1 is content-complete.**
The command contract below is real, the app shell has real Map/node-detail
UI, and every node ARCHITECTURE.md §10.1 lists for vertical 1 now exists:
the classical/math trunk, the quantum evidence/postulate layer, the
formalism-equivalence trio, the three dead ends, and the
`uncertainty-principle` capstone. **This content has not yet been reviewed
by a physicist** — the user is arranging a physics-validation pass next.
Everything below is written so that pass has a single place to start.

### Content summary

24 nodes, cluster `uncertainty-1927` for everything vertical-1-specific
(ARCHITECTURE.md §10.1's own name) plus `foundations-math` for the shared
`algebra`/`calculus`/`complex-numbers` foundation:
- **Trunk** (stage 1, low risk): `probability-stddev`, `fourier-analysis`,
  `fourier-uncertainty` (math); `harmonic-oscillator`, `superposition`,
  `wave-packets` (concept).
- **Quantum evidence/postulates** (stage 2, highest risk): `youngs-double-slit`,
  `photoelectric-effect`, `davisson-germer`, `scattering-counts` (evidence);
  `planck-einstein-relation`, `de-broglie`, `born-rule`, `observables-only`
  (postulate — the last `subtype: methodological`, `status: relaxed`).
- **Formalism equivalence** (stage 3): `matrix-mechanics`, `wave-mechanics`
  (math); `same-machine` (concept).
- **Dead ends + capstone** (stage 4): `psi-as-real-wave`, `exact-trajectories`,
  `heisenberg-microscope` (deadend, `status: falsified`); `uncertainty-principle`
  (capstone).

47 edges: 42 `requires` + 5 `supports`. 39 misconceptions, 65 problems, all
`verified: true`. `de-broglie` carries a `modern`-basis override (confirmed
visually recoloring on toggle). No people/codex content — drama layer is M4.

### Postulate audit — `uncertainty-principle` (invariant 7)

Derivation: `fourier-uncertainty`'s pure-math Δx·Δk ≥ 1/2, converted to
physics by **`de-broglie`** (p=ħk, trading Δk for Δp) and **`born-rule`**
(|ψ|² as a probability density, without which "Δx is a standard deviation"
has no physical referent). **`planck-einstein-relation`** is consumed
transitively (ħ is Planck's constant, already in `de-broglie`'s own audit).
All three exist as nodes with `supports` edges from stage 2. `wave-mechanics`
is a `requires` parent but not a postulate — needed only to know that
position/momentum wavefunctions are the Fourier pair the math bound applies to.

### Consolidated judgment-call list for physics review

Every non-mechanical content decision across all 4 stages, in one place:

1. **`fourier-uncertainty`** framed as pure Fourier-analysis math, no
   physical interpretation until `de-broglie`/`born-rule` attach it — the
   deliberate anti-Born-rule-smuggling move ARCHITECTURE.md §1 calls for.
2. **All 5 `supports` weights** (stage 2): `photoelectric-effect`→`planck-einstein-relation`
   (5), `planck-einstein-relation`→`de-broglie` (2, ARCHITECTURE.md §2.2's
   own verbatim example), `davisson-germer`→`de-broglie` (5),
   `youngs-double-slit`→`born-rule` (4), `scattering-counts`→`born-rule` (4).
3. **The `requires`/`supports` direction pattern**: evidence-first when
   evidence predates and motivates a postulate; postulate-first when the
   postulate predates its confirming evidence (`de-broglie`/`davisson-germer`,
   `born-rule`/`scattering-counts`).
4. **`observables-only`**: methodological/relaxed (not physical/falsified),
   no `supports` or `requires` edges of its own until `matrix-mechanics`
   requires it.
5. **`planck-einstein-relation`** scoped specifically to Einstein's 1905
   light-quantum postulate, not Planck's 1900 blackbody-oscillator
   quantization (that belongs to the deferred ultraviolet-catastrophe
   cluster, §10.4).
6. **`observables-only`→`matrix-mechanics`** and **`born-rule`→`wave-mechanics`**
   (stage 3): framed as "technical realization of a stance" and "needed to
   interpret the output," respectively — distinct claims from "just related."
7. **`same-machine`'s T2 problems** are intentionally simple same-number
   translation exercises, not a full change-of-basis derivation (real
   graduate linear algebra, out of scope here).
8. **`psi-as-real-wave`'s `killedBy`** (`["wave-packets","wave-mechanics","born-rule"]`)
   is an interpretive mapping of ARCHITECTURE.md's descriptive phrasing
   ("spreading packets, 3N-configuration-space") onto existing node ids —
   not a literal match.
9. **`heisenberg-microscope`'s `killedBy`** points at `uncertainty-principle`
   rather than the not-yet-written `bohr-pushback-1927` codex entry
   ARCHITECTURE.md names.
10. **`exact-trajectories`** explicitly discloses the De Broglie–Bohm
    (pilot-wave) exception — this tree describes the mainstream historical
    development, not an adjudication of that live interpretive debate.
11. **No `forces` edges used anywhere yet** — no clean instance survived
    scrutiny (e.g. Born's rule wasn't strictly *forced* by `psi-as-real-wave`'s
    failure); left for the `bohr-pushback-1927` codex entry (M4) to carry
    that causal story properly.

### Scripts and app shell

- `scripts/validate.py` / `scripts/verify_problems.py`: green (24 nodes, 47
  edges, 65/65 verified). No script changes across any of the 4 stages —
  `sympify`'s default namespace covered every new symbol/function needed,
  including the project's first complex-exponential double-differentiation
  (stage 3) and first `killedBy` cross-references resolving forward within
  the same batch (stage 4).
- App shell (Vite + TS strict + React): `src/model/content.ts`
  (`import.meta.glob` + dev-mode ajv), `src/model/graph.ts`
  (`buildGraph`/`isAcyclic`/`topologicalSort`/`load`/`effectiveType`),
  `src/model/layout.ts` (`elkjs`), `src/model/problemPreview.ts`
  (`{{param}}` substitution for read-only previews). `src/ui/Map.tsx` +
  `DagCanvas.tsx` render the full DAG including dead-end (gray/dashed) and
  capstone (amber) styling and all 5 `supports` edges (two pointing
  "backwards" against layout flow); `src/ui/NodeDetail.tsx` has Learn/
  Checkpoints/Resources/Codex(empty)/Problems tabs; `src/ui/App.tsx` is a
  hash router; `src/ui/Prose.tsx` renders via `marked`+`marked-katex-extension`;
  `src/store/uiStore.ts` is Zustand's first use. `npm run build` zero-TS-error
  clean (large-chunk warning, not yet code-split, fine at this scale).
  **Bug fixed this stage**: `<NodeDetail nodeId={route.id} />` had no `key`
  prop, so React reused the component instance across node navigations —
  the selected tab silently carried over from the previously-viewed node
  instead of resetting to Learn. Fixed with `key={route.id}` in `App.tsx`.
  Two LaTeX authoring bugs (mixed math/text-mode MCQ choices) were also
  caught and fixed in stage 3 — see that commit.
- vitest: 15 tests green across `graph`/`content`/`layout`/`problemPreview`
  test files. `load(algebra)`=22, `load(calculus)`=20 against the full
  24-node graph, hand-verified before each of the last three stages' test
  updates — matched on the first run every time. Component rendering is
  verified manually via headless Playwright, not vitest; a
  `page.click("text=...")` locator was observed to hang on a genuinely
  enabled button (test-harness quirk, not an app bug) — use
  `getByRole(...).click({force:true})` if it recurs.

### Deferred (not built, don't assume they exist)

Fog-of-war/unlock gating, bronze/silver standing rings, `frontier()` (need
Dexie/`UserState`, M3); time-scrub slider (explicitly stretch); drama
pins/real codex content, including `bohr-pushback-1927` (M4);
grading/ECF/`LatexInput`/`ProblemPlayer` interactivity (M2).

### Next up

Vertical 1's content is done pending physics review. Natural next steps:
vertical 2 (special relativity, ARCHITECTURE.md §10.2 — the recommended
next vertical, shallow tree, good for validating assessment mechanics) or
progressing M2 (grading/ECF engine) against the content that already
exists. Either way, don't build further on top of this vertical's judgment
calls (§ above) as settled fact until the validation pass reports back.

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
