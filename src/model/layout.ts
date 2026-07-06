import ELK from "elkjs/lib/elk.bundled.js";
import type { Edge, TreeNode } from "./types";

// The default `elkjs` entry point spins up a Web Worker via a script path
// that doesn't resolve cleanly through Vite's bundling; `elk.bundled.js` runs
// the same layered (Sugiyama) algorithm synchronously in-process, which is
// what ARCHITECTURE.md §6.1 calls for ("elkjs computing positions from the
// requires subgraph").

export interface NodeLayout {
  x: number;
  y: number;
  width: number;
  height: number;
}

const NODE_WIDTH = 180;
const NODE_HEIGHT = 64;

const elk = new ELK();

export async function computeLayout(
  nodes: TreeNode[],
  requiresEdges: Edge[]
): Promise<Record<string, NodeLayout>> {
  const elkGraph = {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": "DOWN",
      "elk.spacing.nodeNode": "40",
      "elk.layered.spacing.nodeNodeBetweenLayers": "80",
    },
    children: nodes.map((n) => ({ id: n.id, width: NODE_WIDTH, height: NODE_HEIGHT })),
    edges: requiresEdges.map((e, i) => ({
      id: `requires-${i}`,
      sources: [e.from],
      targets: [e.to],
    })),
  };

  const result = await elk.layout(elkGraph);

  const layout: Record<string, NodeLayout> = {};
  for (const child of result.children ?? []) {
    layout[child.id] = {
      x: child.x ?? 0,
      y: child.y ?? 0,
      width: child.width ?? NODE_WIDTH,
      height: child.height ?? NODE_HEIGHT,
    };
  }
  return layout;
}
