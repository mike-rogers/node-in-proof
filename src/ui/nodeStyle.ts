import type { NodeType } from "../model/types";

// Per ARCHITECTURE.md §2.1's node-type color table.
export interface NodeStyle {
  fill: string;
  stroke: string;
  dashed: boolean;
}

export const NODE_STYLES: Record<NodeType, NodeStyle> = {
  math: { fill: "#e9d5ff", stroke: "#7e22ce", dashed: false },
  concept: { fill: "#ccfbf1", stroke: "#0f766e", dashed: false },
  evidence: { fill: "#fed7cc", stroke: "#c2410c", dashed: false },
  postulate: { fill: "#fbcfe8", stroke: "#be185d", dashed: false },
  deadend: { fill: "#e5e7eb", stroke: "#4b5563", dashed: true },
  capstone: { fill: "#fde68a", stroke: "#b45309", dashed: false },
};
