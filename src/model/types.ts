// Mirrors ARCHITECTURE.md §3. Normative shape lives in /content/schema/*.schema.json;
// these types describe the same data for TS consumers. User-state-side interfaces
// (UserState, NodeMastery, EvidenceRecord, Wager, ReviewItem) land with Dexie in M3.

// ---------- concept layer ----------

export type NodeType = "math" | "concept" | "evidence" | "postulate" | "deadend" | "capstone";
export type Basis = "historical" | "modern";

export interface TreeNode {
  id: string;
  title: string;
  type: NodeType;
  subtype?: "physical" | "methodological";
  status?: "active" | "relaxed" | "falsified";
  cluster: string;
  summary: string;
  body: string;
  tiers?: { t1: string; t2: string; t3: string };
  killedBy?: string[];
  basis?: Partial<Record<Basis, { type: NodeType; note: string }>>;
  resources: Resource[];
  checkpoints: Checkpoint[];
}

export interface Resource {
  kind: "video" | "text" | "interactive" | "paper";
  title: string;
  url: string;
  note?: string;
  tier?: 1 | 2 | 3;
}

export interface Checkpoint {
  title: string;
  kind: "home-experiment" | "cross-reference" | "computation";
  body: string;
}

export interface Edge {
  from: string;
  to: string;
  kind: "requires" | "supports" | "forces";
  tierRequired?: 1 | 2 | 3;
  weight?: 1 | 2 | 3 | 4 | 5;
  note?: string;
  basisOnly?: Basis;
}

// ---------- drama layer ----------

export interface Person {
  id: string;
  name: string;
  lived: string;
  note?: string;
}

export type CodexKind = "breakthrough" | "confrontation" | "adoption" | "tragedy" | "irony" | "rejection";

export interface CodexEntry {
  id: string;
  date: string;
  title: string;
  cast: string[];
  kind: CodexKind;
  body: string;
  refs: { nodes?: string[]; edges?: [string, string][] };
}

// ---------- assessment layer (content side) ----------

export interface Misconception {
  id: string;
  nodeId: string;
  description: string;
  correction: string;
}

export type ProblemKind = "concept-mcq" | "faded-worked" | "find-the-error" | "transfer";
export type ErrorClass = "conceptual" | "procedural" | "transcription" | "notation";

export interface ProblemTemplate {
  id: string;
  kind: ProblemKind;
  tier: 1 | 2 | 3;
  primaryNode: string;
  exercises: Record<string, number>;
  params: Record<string, ParamSpec>;
  statement: string;
  solution: SolutionStep[];
  choices?: Choice[];
  plantedError?: PlantedError;
  verified: boolean;
}

export interface ParamSpec {
  min?: number;
  max?: number;
  set?: (number | string)[];
  constraint?: string;
}

export interface SolutionStep {
  id: string;
  prompt: string;
  expr: string;
  grade: "symbolic" | "numeric" | "exact-choice";
  tolerance?: number;
  nodeAttribution?: string;
}

export interface Choice {
  latex: string;
  correct: boolean;
  misconceptionId?: string;
}

export interface PlantedError {
  stepId: string;
  errorClass: ErrorClass;
  explanation: string;
}
