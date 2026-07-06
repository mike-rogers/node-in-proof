# ARCHITECTURE.md — The Physics Technology Tree

> A dependency-graph approach to learning physics: nodes with costs and
> prerequisites, evidence and postulates made explicit, dead ends celebrated,
> human drama attached, and progression gated by humane assessment.
>
> This document is the handoff contract. Agents and humans working on this
> codebase should treat the invariants in §9 as hard constraints and everything
> else as strong defaults that require a written rationale to override.

---

## 1. Vision and principles

Standard physics curricula are organized historically and institutionally
(mechanics → E&M → thermo → "modern physics"), not by dependency structure.
This project reorganizes physics as an explicit directed acyclic graph (DAG)
of ideas — a "technology tree" — where every node declares what it costs,
what it requires, what evidence supports it, and what it unlocks.

Design principles, in priority order:

1. **Honesty about structure.** Every arrow in the graph is a claim. Postulates
   are visibly postulates. Hidden assumptions (e.g., the Born rule smuggled into
   "Δx is a standard deviation") are modeling bugs, to be surfaced and fixed.
2. **Failures are content.** Dead ends (the aether, Rayleigh–Jeans, ψ-as-charge-
   density, Heisenberg's microscope) are first-class nodes. Intuition is built
   by watching good ideas fail.
3. **Assessment localizes, never punishes.** Multi-step problems are paths
   through the DAG. Errors are attributed to the node that produced them
   (error-carried-forward grading), not to the problem as a whole.
4. **Momentum over gatekeeping.** Gates are soft. Self-attestation unlocks
   children immediately; mastery status remains provisional until spaced
   retrieval checks pass. Adults quit when hard-locked; the tree remembers
   debts instead.
5. **Humans in the graph.** A drama layer (dated codex entries with a cast)
   attaches to nodes and edges. Drama frequently explains *why a node has the
   shape it has* (the uncertainty paper as a weapon; the microscope dead end
   born from a specific Bohr–Heisenberg fight).
6. **Content is data.** All nodes, edges, problems, and codex entries are
   validated JSON. The app is a renderer. Agents extend the tree by writing
   data that passes the validators, not by writing UI code.
7. **Discovery is a transaction, not an event.** Physics is produced,
   contested, and accepted by humans inside a zeitgeist; a result that is
   never successfully communicated is not yet a discovery, only a notion.
   The tree therefore records *reception* as part of the record: true ideas
   that lost their first negotiation (the Semmelweis pattern; Boltzmann and
   atomism), adequate theories demoted on economy rather than falsification
   (Lorentz ether), and credit withheld for human reasons (Jordan's Nobel).
   Codex kind `rejection` exists for exactly this. Authors must resist
   sanding these stories smooth: the friction is the lesson.

Non-goals (v1): accounts/servers, social features, LLM-graded free-form proofs
(designed for, not built), mobile-first layout, coverage of all of physics.

---

## 2. Domain model overview

Three layers share one graph:

```
CONCEPT LAYER   nodes + edges (the DAG proper; assessable; has tiers)
DRAMA LAYER     codex entries + people (dated; attach to nodes/edges; never gate)
ASSESSMENT LAYER problem templates, misconceptions, evidence records, mastery
                 estimates, review queue (reads/writes user state, keyed to nodes)
```

### 2.1 Node types

| type        | meaning                                         | color (UI) | assessable |
|-------------|-------------------------------------------------|------------|------------|
| `math`      | mathematical tool or theorem                    | purple     | yes        |
| `concept`   | physical concept or model                       | teal       | yes        |
| `evidence`  | experiment / observation                        | coral      | yes (light)|
| `postulate` | adopted axiom (subtype: `physical`\|`methodological`) | pink | yes (light)|
| `deadend`   | failed idea preserved for its lesson            | gray, dashed | yes (light)|
| `capstone`  | major synthesis result                          | amber      | yes        |

Notes:
- `postulate/methodological` covers doctrines about *theories* rather than
  nature (e.g., Heisenberg's "observables only"). These relax rather than
  falsify; the schema records `status: active|relaxed|falsified`.
- Dead ends and evidence nodes are "lightly assessable": a few conceptual
  checks ("what killed this idea?", "what would falsify this?"), no tier grind.

### 2.2 Edge kinds

| kind       | semantics                                           | rendering    |
|------------|------------------------------------------------------|--------------|
| `requires` | derivational/pedagogical prerequisite (the DAG core) | solid arrow  |
| `supports` | evidence supports a postulate/claim; carries `weight` 1–5 | dashed arrow |
| `forces`   | the failure of X forced the adoption of Y            | dashed arrow, distinct hue |

Only `requires` edges participate in acyclicity checks, tier gating, and
topological layout. `supports` and `forces` are annotations on the same graph.
`weight` on `supports` encodes coerciveness: Michelson–Morley → light-speed
constancy is a 5; aesthetic symmetry → de Broglie (in 1924) is a 2.

### 2.3 Tiers (per assessable node)

- **T1 — Follow**: can follow the argument, restate it, spot the misconception.
- **T2 — Reproduce**: can reproduce the derivation / run the computation.
- **T3 — Wield**: can transfer to a novel problem in unfamiliar dress.

`requires` edges declare `tierRequired` (default 1): the parent tier needed
before the child unlocks. Example: Noether needs Lagrangian@T2 but symmetry@T1.

### 2.4 Basis views

The same node can have different types under different axiom bases:

- **historical** basis: types as of discovery (de Broglie = postulate in 1924).
- **modern** basis: minimal-axiom view (de Broglie = theorem under Schrödinger's
  axioms; Einstein's second postulate derivable from the first + Maxwell).

Nodes carry a `basis` map overriding `type` (and optionally edges) per view.
The UI exposes a toggle. This is the single most clarifying feature of the
project: the difference between how physics was *discovered* and how it is
*load-bearing*.

### 2.5 Computed graph properties

- **load(node)**: number of descendants over `requires` edges — how much of the
  tree re-locks if this node is revoked. Displayed on postulates.
- **frontier(user)**: unlocked-but-unmastered nodes (the "what next" surface).
- Both computed at runtime from content + user state; never stored in content.

---

## 3. Data model (schemas)

Schemas are expressed here as TypeScript interfaces for readability; the
normative machine-checked versions live in `/content/schema/*.schema.json`.
IDs are immutable slugs (`kebab-case`), globally unique across all content.

```ts
// ---------- concept layer ----------

type NodeType = "math" | "concept" | "evidence" | "postulate" | "deadend" | "capstone";
type Basis = "historical" | "modern";

interface TreeNode {
  id: string;                    // "fourier-uncertainty", immutable
  title: string;
  type: NodeType;
  subtype?: "physical" | "methodological";   // postulates only
  status?: "active" | "relaxed" | "falsified"; // postulates & deadends
  cluster: string;               // e.g. "uncertainty-1927" (layout/region grouping)
  summary: string;               // one sentence, plain language
  body: string;                  // markdown with $...$ / $$...$$ LaTeX
  tiers?: { t1: string; t2: string; t3: string }; // what each tier means HERE
  killedBy?: string[];           // deadends: node/codex ids that did the killing
  basis?: Partial<Record<Basis, { type: NodeType; note: string }>>;
  resources: Resource[];
  checkpoints: Checkpoint[];     // independent validation paths (see below)
}

interface Resource {
  kind: "video" | "text" | "interactive" | "paper";
  title: string;                 // e.g. 3Blue1Brown episode title
  url: string;
  note?: string;                 // why this resource, and for which tier
  tier?: 1 | 2 | 3;
}

// A checkpoint is a way to verify the node's claim WITHOUT trusting this
// project: a home experiment, a cross-reference, a computation the user
// can run in their own tooling. Every math/concept/capstone node MUST
// ship at least one. (Ex: single-slit laser spread for uncertainty;
// Audacity spectrograms for Fourier; Griffiths §1.6 as textual cross-check.)
interface Checkpoint {
  title: string;
  kind: "home-experiment" | "cross-reference" | "computation";
  body: string;                  // instructions, markdown
}

interface Edge {
  from: string;                  // node id (parent)
  to: string;                    // node id (child)
  kind: "requires" | "supports" | "forces";
  tierRequired?: 1 | 2 | 3;      // requires-edges only, default 1
  weight?: 1 | 2 | 3 | 4 | 5;   // supports-edges only
  note?: string;
  basisOnly?: Basis;             // edge exists only in one basis view
}

// ---------- drama layer ----------

interface Person {
  id: string;                    // "heisenberg"
  name: string;
  lived: string;                 // "1901–1976"
  note?: string;
}

interface CodexEntry {
  id: string;                    // "copenhagen-siege-1926"
  date: string;                  // ISO date or "1926-10" or "1925~" (fuzzy ok)
  title: string;
  cast: string[];                // person ids
  kind: "breakthrough" | "confrontation" | "adoption" | "tragedy" | "irony"
      | "rejection";             // a true idea losing its first negotiation
                                 // (the Semmelweis pattern; Boltzmann & atomism)
  body: string;                  // the story, markdown; cite sources in-text
  refs: { nodes?: string[]; edges?: [string, string][] };
}

// ---------- assessment layer (content side) ----------

interface Misconception {
  id: string;                    // "uncertainty-is-measurement-disturbance"
  nodeId: string;                // where it lives
  description: string;           // the wrong belief, stated fairly
  correction: string;
}

type ProblemKind =
  | "concept-mcq"       // T1; distractors MUST reference misconception ids
  | "faded-worked"      // T2; a solution path with steps progressively blanked
  | "find-the-error"    // T1/T2; a worked solution with one planted error
  | "transfer";         // T3; same structure, unfamiliar clothing

interface ProblemTemplate {
  id: string;
  kind: ProblemKind;
  tier: 1 | 2 | 3;
  primaryNode: string;                     // the node being assessed
  exercises: Record<string, number>;       // nodeId -> attribution weight, sums to 1
                                           // e.g. { "fourier-uncertainty": .5,
                                           //        "de-broglie": .3, "algebra": .2 }
  params: Record<string, ParamSpec>;       // randomized parameters
  statement: string;                       // markdown+LaTeX, {{param}} interpolation
  solution: SolutionStep[];                // full symbolic path (faded at runtime)
  choices?: Choice[];                      // concept-mcq only
  plantedError?: PlantedError;             // find-the-error only
  verified: boolean;                       // set true ONLY by the CI verifier
}

interface ParamSpec { min?: number; max?: number; set?: (number|string)[]; constraint?: string; }

interface SolutionStep {
  id: string;
  prompt: string;                // what the user is asked to produce at this step
  expr: string;                  // LaTeX template of the correct expression,
                                 // written in terms of params AND prior step ids,
                                 // so ECF can recompute downstream from a user's
                                 // erroneous intermediate (see §5.2)
  grade: "symbolic" | "numeric" | "exact-choice";
  tolerance?: number;            // numeric only
  nodeAttribution?: string;      // override: which node THIS step evidences
}

interface Choice { latex: string; correct: boolean; misconceptionId?: string; }
interface PlantedError { stepId: string; errorClass: ErrorClass; explanation: string; }

type ErrorClass = "conceptual" | "procedural" | "transcription" | "notation";
```

```ts
// ---------- assessment layer (user side; lives in IndexedDB, never in content) ----------

interface UserState {
  version: number;               // schema version for migrations
  mastery: Record<string, NodeMastery>;   // nodeId ->
  attempts: EvidenceRecord[];    // append-only log, step-granular
  calibration: Wager[];          // prediction-vs-outcome history
  reviewQueue: ReviewItem[];     // spaced retrieval schedule
  settings: { basis: Basis; theme: string };
}

interface NodeMastery {
  tier: 0 | 1 | 2 | 3;           // highest tier reached
  standing: "locked" | "provisional" | "confirmed"; // bronze vs silver+
  estimate: number;              // 0..1, knowledge-tracing posterior
  lastEvidence: string;          // ISO timestamp
}

interface EvidenceRecord {
  ts: string;
  problemId: string;
  stepId?: string;
  nodeId: string;                // ATTRIBUTED node (may be an ancestor!)
  outcome: "correct" | "error";
  errorClass?: ErrorClass;
  ecf: boolean;                  // graded under error-carried-forward?
}

interface Wager { ts: string; problemSetId: string; predicted: number; actual: number; }

interface ReviewItem {
  nodeId: string;
  due: string;                   // ISO date
  intervalDays: number;          // 2 → 7 → 21 → 60 ladder, reset on lapse
}
```

Schema rules the validators enforce (see §8): `requires` subgraph is acyclic;
all id references resolve; `exercises` weights sum to 1.0 ± ε; every
`concept-mcq` distractor carries a `misconceptionId`; every assessable node has
≥1 checkpoint and ≥1 problem per unlockable tier; `verified` is only ever set
by CI.

---

## 4. Progression and assessment mechanics

### 4.1 Gating (soft by design)

A node is **visible** always (fog-of-war hides only detail, never existence),
**unlocked** when every `requires` parent meets its `tierRequired` at standing
`provisional` or better, and **gates its children** per tier as declared.

Unlock paths per tier:

1. Work the problems: tier reached when the knowledge-tracing estimate for the
   node crosses the mastery threshold (default 0.85) with ≥ N distinct
   problems (default N=3 for T1/T2, 2 for T3).
2. Self-attest ("yeah, I get it"): immediately grants the tier at standing
   `provisional`. Children unlock. The node enters the review queue.
3. `confirmed` standing requires passing spaced retrieval checks
   (intervals 2 → 7 → 21 → 60 days; a lapse demotes to `provisional` and
   resets the ladder one rung).

Rationale: momentum matters more than purity for adult self-learners, but
self-assessed understanding is unreliable (fluency illusion). Provisional
standing is visible in the UI (bronze ring) and accrues "research debt"
surfaced on the map.

### 4.2 Wagers and calibration

Before any problem set, the user predicts their score (a slider). After, the
app records (predicted, actual) and maintains a running Brier score and a
calibration curve, shown on a small dashboard. Miscalibration is treated as
its own trainable skill; chronic overconfidence on a node's problems weights
the knowledge-tracing prior down slightly.

### 4.3 Error taxonomy and consequences

| class          | example                          | gates tier? | evidence effect |
|----------------|----------------------------------|-------------|-----------------|
| `conceptual`   | wrong law, wrong model applied   | yes         | strong negative on primary node |
| `procedural`   | sign error, bad algebra move     | no          | negative on the *ancestor* skill node (e.g. `algebra`) |
| `transcription`| copied a number wrong            | no          | near-zero; tallied for the sanity-check curriculum |
| `notation`     | LaTeX/syntax slip                | no          | zero on physics; small negative on `latex-fluency` |

The tree includes an early, cheap, high-load node `sanity-checks`
(dimensional analysis, limiting cases, order-of-magnitude): the physicist's
actual defense against slips. `find-the-error` problems feed it.

### 4.4 Evidence attribution

Every graded step emits one `EvidenceRecord` attributed to a node — by default
the problem's `exercises` distribution, overridable per step. Knowledge
tracing runs per node over its evidence stream (a standard 4-parameter BKT:
prior, learn, slip, guess; parameters are per-node content with sane defaults).
The payoff is diagnosis: slips clustering on an ancestor trigger a remediation
suggestion *there*, not a re-grind of the physics node.

---

## 5. Grading architecture

### 5.1 Grader interface (pluggable)

```ts
interface Grader {
  grade(step: SolutionStep, userLatex: string, env: Env): Verdict;
}
interface Verdict { outcome: "correct"|"error"; errorClass?: ErrorClass; note?: string; }
```

Backends:

- **SymbolicGrader (v1, local, default).** Parse user LaTeX with CortexJS
  Compute Engine → canonicalize → test structural equality against the step's
  expected expression (evaluated in the current `Env`). Fallback: random-point
  numeric sampling over the free symbols (k trials, tolerance), the standard
  CAS equality heuristic. `\frac{x}{2}`, `x/2`, and `0.5x` must all pass.
- **LLMGrader (future, optional).** For free-form derivations. Same interface;
  requires an API adapter; never a dependency of core progression.

### 5.2 Error-carried-forward (ECF) — the core pedagogical feature

Because `SolutionStep.expr` templates are written in terms of params **and
prior step ids**, grading a faded worked example proceeds step-by-step with a
mutable environment:

```
env = randomize(params)
for step in solution:
    expected = eval(step.expr, env)          # uses env, incl. prior USER values
    verdict  = grader.grade(step, userInput, env)
    env[step.id] = parse(userInput)          # user's value flows DOWNSTREAM,
                                             # right or wrong
```

A slip at step 2 makes step 3's *expected* value recompute from the user's
wrong intermediate; correct method thereafter grades correct. At set end, the
app reports the divergence point ("everything after step 2 was right given
your step 2 — here's the one slip"), classifies the error, and attributes
evidence accordingly. This reproduces UK-style method/accuracy marking as a
pure computation — no LLM, no server.

Guard: if a user's wrong intermediate makes later steps degenerate (divide by
zero, negative under a radical), the player flags it immediately as a
sanity-check teaching moment rather than letting the set silently break.

### 5.3 Verification of content (never trust an unexecuted solution)

CI runs `/scripts/verify_problems.py`: for each template, sample ≥50 param
draws, execute the full solution path in SymPy, check every step's expression
is well-formed, consistent with the grade spec, and that the final result
satisfies template-declared invariants (units, limits). Only then is
`verified: true` written. The app refuses to serve unverified problems except
in a dev flag mode.

---

## 6. Frontend architecture

### 6.1 Stack

- **Vite + TypeScript + React** (agent familiarity trumps bundle-size golf),
  Zustand for state. No SSR, no router beyond hash-based views. Deployable as
  static files anywhere.
- **DAG layout: elkjs** (layered/Sugiyama) computing positions from the
  `requires` subgraph; rendering is hand-rolled SVG (nodes as components), so
  node types, basis toggling, standing rings, and drama pins stay fully under
  our control. `supports`/`forces` edges render as overlays, toggleable.
- **Math rendering: KaTeX** (synchronous, fast) everywhere markdown is shown.
- **Persistence: IndexedDB via Dexie**, one table per user-state collection,
  `version` field + migration functions. Export/import = one JSON blob from a
  button; this is also the backup story. localStorage only for theme/basis.
- **Content loading:** static JSON fetched at boot, validated in dev mode
  against the JSON Schemas (ajv), trusted in prod (CI already validated).

### 6.2 Views

1. **Map** — the DAG. Fog-of-war detail hiding; color by type; bronze/silver
   rings for standing; postulate `load` badges; basis toggle (historical ↔
   modern, animating type recolor); drama pins on nodes with codex entries;
   time-scrub slider (stretch) lighting nodes in discovery order.
2. **Node detail** — tabs: Learn (body, tiers), Checkpoints, Resources,
   Codex (attached drama), Problems (per tier, with wager slider).
3. **Problem player** — renders a template instance; per-step LaTeX input
   (§6.3) with a "check my work so far" affordance on every step (immediate
   feedback is the point); end-of-set ECF report with divergence point.
4. **Review queue** — due retrieval checks; two minutes a day; lapses demote.
5. **Calibration dashboard** — Brier score trend, calibration curve, research-
   debt list (provisional nodes and their due dates).

### 6.3 The LaTeX input component (spec)

A textbox-based editor with live preview, per the design discussion:

- **Editor: CodeMirror 6** with a small custom tokenizer (a full LaTeX grammar
  is overkill; math-mode subset suffices: commands, braces, superscript/
  subscript, symbols).
- **Coloring scheme (the "curly brace problem"):**
  - Command skeletons — the control word *and its own braces* — take the
    skeleton color (the user's "color C"): `\frac{}{}`, `\sqrt{}`.
  - Argument *contents* are colored by **nesting depth**, cycling a small
    palette (depth 1 = A, depth 2 = B, depth 3 = A′, ...). Depth-cycling
    generalizes the user's per-argument A/B intent and stays readable when
    fractions nest inside radicals inside exponents.
  - Active brace-pair highlight at the cursor; unmatched braces get a lint
    underline. Palette capped at 3–4 hues — beyond that, color becomes noise.
- **Preview: KaTeX**, debounced ~60 ms, `throwOnError:false`; parse errors
  render as a subtle inline marker, never a blank preview.
- **Grading hook:** on submit, the raw LaTeX goes to the Grader (§5.1);
  display formatting differences are never penalized (structural equality).
- **Stretch:** hover-sync between source token and rendered subexpression
  (requires wrapping KaTeX output groups; nontrivial; not v1).
- `latex-fluency` exists as a hidden skill node accruing evidence from
  `notation`-class slips, so the tool can gently offer syntax help when the
  evidence says notation — not physics — is the obstacle.

---

## 7. Repository layout

```
/content/
  nodes/<cluster>.json        # arrays of TreeNode, one file per cluster
  edges.json                  # all edges (small enough; revisit if not)
  people.json
  codex/<cluster>.json
  misconceptions.json
  problems/<cluster>/<node>.json
  schema/*.schema.json        # normative JSON Schemas for all of the above
/scripts/
  validate.py                 # schema + referential integrity + acyclicity
  verify_problems.py          # SymPy execution of solution paths (§5.3)
  stats.py                    # loads, orphan nodes, coverage report
/src/
  model/                      # TS types mirroring schemas; graph algorithms
  grading/                    # Grader interface, SymbolicGrader, ECF engine
  tracing/                    # BKT, review scheduling, calibration
  ui/                         # views (§6.2), LatexInput, DagCanvas
  store/                      # Dexie tables, migrations, export/import
/tests/                       # vitest: grading, ECF, tracing, graph invariants
ARCHITECTURE.md               # this file
CONTENT_GUIDE.md              # authoring how-to distilled from §8–9 (todo)
```

---

## 8. Content pipeline

Authoring flow (human or agent):

1. Write/edit JSON under `/content/`. IDs are forever; never rename, only
   deprecate (`status` fields exist for this).
2. `python scripts/validate.py` — schemas, dangling refs, `requires`
   acyclicity, weight sums, per-node minimums (checkpoint, problems per tier,
   MCQ misconception coverage).
3. `python scripts/verify_problems.py` — executes every solution path in
   SymPy across sampled params; stamps `verified`.
4. CI runs both plus the vitest suite on every PR. A content PR that reddens
   CI does not merge, no exceptions.

Authoring norms:

- Node `body` text: derivations sketched, not textbook-length; the body's job
  is orientation and the *shape* of the argument; resources carry depth.
- Every quantitative claim in a body should be checkable via a checkpoint or
  resource. "Trust me" is not a citation.
- Codex entries cite sources inline (biographies, collected papers, AIP oral
  histories). Drama must be true; the temptation to improve anecdotes is the
  field's oldest dead end.
- Prefer adding a `misconception` + distractor over adding a tenth routine
  problem. Diagnostic value beats volume.

---

## 9. Invariants and conventions for agents (hard constraints)

1. The `requires` subgraph MUST remain acyclic. Run `validate.py` before
   proposing any edge change.
2. Node ids are immutable. Deprecate; never rename or reuse.
3. Never set `verified: true` by hand. Only `verify_problems.py` in CI does.
4. Never write to `/content` and `/src/grading` in the same PR without a
   stated reason (content bugs and grader bugs must be separable).
5. Every new assessable node ships: ≥1 checkpoint, tier descriptions, ≥3 T1
   problems (with misconception-linked distractors), ≥2 T2 faded-worked
   templates. Dead ends/evidence/postulates ship ≥2 light conceptual checks.
6. Every `supports` edge carries a `weight` and a `note` naming the experiment
   or argument. Every `forces` edge names its codex entry if one exists.
7. Hidden-postulate audits: any PR adding a capstone must include a section in
   its description listing the postulates the derivation consumes, and each
   must exist as a pink node with `supports` edges. (The Born rule was missed
   once by the project's own author; the audit exists because of it.)
8. UserState schema changes require a Dexie migration and a version bump; the
   export/import round-trip test must pass.
9. Copyright: resource entries link out; never inline copyrighted text beyond
   short attributed references.

---

## 10. Seed verticals

### 10.1 Vertical 1 (v0 target): the uncertainty principle — designed

Nodes (cluster `uncertainty-1927` + shared foundations): calculus,
complex-numbers, probability-stddev, harmonic-oscillator, superposition,
fourier-analysis, youngs-double-slit (evidence), wave-packets,
fourier-uncertainty (math: Δx·Δk ≥ ½), photoelectric-effect (evidence),
planck-einstein-relation (postulate: E = hf), de-broglie (postulate,
historical basis; theorem, modern basis), davisson-germer (evidence),
born-rule (postulate; load: enormous), scattering-counts (evidence),
observables-only (postulate/methodological, status: relaxed),
matrix-mechanics (math), wave-mechanics (math), same-machine (concept:
equivalence), psi-as-real-wave (deadend; killedBy: spreading packets,
3N-configuration-space), exact-trajectories (deadend; killedBy: capstone),
heisenberg-microscope (deadend; killedBy: bohr-pushback codex entry),
uncertainty-principle (capstone: Δx·Δp ≥ ħ/2), sanity-checks (early utility
node), latex-fluency (hidden).

Codex entries: helgoland-1925, three-man-paper-1925, arosa-1925,
equivalence-1926, born-rule-1926, munich-clash-1926, copenhagen-siege-1926,
uncertainty-paper-1927, bohr-pushback-1927, solvay-1927, nobel-epilogue
(Heisenberg's solo 1932 prize; Born's delayed 1954; Jordan's absence).

Signature checkpoints: Audacity spectrogram (whistle vs snap) for Fourier
uncertainty; single-slit laser spread for the capstone; Griffiths §1.6 and
3Blue1Brown "The more general uncertainty principle, regarding Fourier
transforms" as cross-references.

### 10.2 Vertical 2 (recommended next): special relativity → E = mc²

The shallowest tree in physics: one postulate pair + algebra. Nodes:
relativity-principle (postulate), light-speed-constancy (postulate in the
historical basis; derivable from relativity-principle + maxwell-fixed-c in the
modern basis — the flagship demo of the basis toggle), michelson-morley
(evidence, weight 5), kennedy-thorndike + ives-stilwell (evidence),
luminiferous-aether (deadend — with the honest subtlety that Lorentz ether
theory was empirically adequate and lost on *economy*, not falsification: a
new lesson type), simultaneity, time-dilation, length-contraction,
lorentz-transform, velocity-addition, relativistic-momentum,
e-equals-mc2 (capstone). Drama: Einstein 1905 (patent office), the
Poincaré/Lorentz priority tangle, the 1919 eclipse celebrity explosion.
Pedagogical property: T2 achievable with high-school algebra throughout —
the ideal second vertical for validating assessment mechanics on real users.

### 10.3 Vertical 3 (the trunk): Lagrangian mechanics → Noether

Calculus-of-variations branch: functionals, euler-lagrange,
principle-of-least-action (postulate/methodological in the historical basis —
teleology anxiety and all — with a codex entry on Maupertuis; standard-tool in
the modern), lagrangian-mechanics, generalized-coordinates, symmetry,
noethers-theorem (capstone; the highest-load node on the eventual full map).
Drama: Emmy Noether denied a paid position at Göttingen; Hilbert's retort that
the Senate was not a bathhouse; her 1918 paper emerging from cleaning up
general relativity's energy-conservation crisis — drama and mathematics
inseparable, which is the thesis of the drama layer in one story.

### 10.4 Candidate 4: the ultraviolet catastrophe (boss-fight cluster)

Requires stat-mech + E&M branches; the original motivating example
(equipartition, cavity modes, rayleigh-jeans as a celebrated deadend,
planck-quantization). Defer until both parent branches exist.

---

## 11. Roadmap

- **M0 — skeleton:** repo scaffold, schemas, validators, empty app shell
  rendering a hardcoded 3-node graph from JSON. (Everything after this is
  parallelizable between content agents and app agents.)
- **M1 — map + node detail:** elkjs layout, type styling, basis toggle,
  resources/checkpoints/codex tabs. Content: uncertainty vertical nodes+edges.
- **M2 — assessment core:** LatexInput, SymbolicGrader, ECF engine, problem
  player, verify_problems.py. Content: T1/T2 problems for the vertical.
- **M3 — progression:** BKT, gating, wagers, review queue, calibration
  dashboard, Dexie persistence + export/import.
- **M4 — drama & polish:** codex UI, drama pins, time scrub (stretch),
  research-debt surfacing. Content: vertical 2.
- **Later:** LLMGrader adapter; hover-sync in LatexInput; authoring UI;
  multi-user sync (explicitly out of scope until the pedagogy is proven).

## 12. Open questions

1. BKT parameters per node: hand-tuned defaults v1; is there enough usage data
   to fit them later, and where would that data live given no server?
2. Should `forces` edges gate anything? (Currently pure annotation.)
3. Basis views beyond two? (e.g., an "axiomatic QM" basis where the Dirac–von
   Neumann axioms are the roots.) Schema supports it; UI complexity says wait.
4. Dead-end assessment: is "what killed this?" enough, or do dead ends deserve
   their own problem kind (defend-the-dead-idea steelmanning)?
5. How much of the drama layer should be quiz-able? (Instinct: none — drama
   is glue, not gate — but dates-and-cast recall might aid retention. Decide
   with users.)
