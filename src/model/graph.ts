import type { Basis, Edge, NodeType, TreeNode } from "./types";

// Graph algorithms over the `requires` subgraph only -- per ARCHITECTURE.md §2.2,
// `supports`/`forces` are annotations and never participate in acyclicity,
// tier gating, or topological layout. frontier() is deferred to M3 -- it
// needs user state, which doesn't exist yet. load() needs only content, so
// it's implemented here (ARCHITECTURE.md §2.5).

export interface Graph {
  nodes: TreeNode[];
  requiresAdjacency: Map<string, string[]>;
}

export function buildGraph(nodes: TreeNode[], edges: Edge[]): Graph {
  const requiresAdjacency = new Map<string, string[]>();
  for (const edge of edges) {
    if (edge.kind !== "requires") continue;
    const children = requiresAdjacency.get(edge.from) ?? [];
    children.push(edge.to);
    requiresAdjacency.set(edge.from, children);
  }
  return { nodes, requiresAdjacency };
}

/** Topological order of node ids over the `requires` subgraph, or null if a cycle exists. */
export function topologicalSort(graph: Graph): string[] | null {
  const WHITE = 0;
  const GRAY = 1;
  const BLACK = 2;
  const color = new Map<string, number>(graph.nodes.map((n) => [n.id, WHITE]));
  const order: string[] = [];
  let hasCycle = false;

  function visit(id: string): void {
    if (hasCycle) return;
    color.set(id, GRAY);
    for (const child of graph.requiresAdjacency.get(id) ?? []) {
      const childColor = color.get(child) ?? WHITE;
      if (childColor === GRAY) {
        hasCycle = true;
        return;
      }
      if (childColor === WHITE) visit(child);
    }
    color.set(id, BLACK);
    order.push(id);
  }

  for (const node of graph.nodes) {
    if (color.get(node.id) === WHITE) visit(node.id);
    if (hasCycle) return null;
  }

  return order.reverse();
}

export function isAcyclic(graph: Graph): boolean {
  return topologicalSort(graph) !== null;
}

/**
 * Number of distinct descendants of `nodeId` over the `requires` subgraph --
 * how much of the tree re-locks if this node were revoked. Displayed on
 * postulates (ARCHITECTURE.md §2.5). Assumes acyclicity (call on a graph
 * that already passed `isAcyclic`).
 */
export function load(graph: Graph, nodeId: string): number {
  const visited = new Set<string>();
  const stack = [...(graph.requiresAdjacency.get(nodeId) ?? [])];

  while (stack.length > 0) {
    const id = stack.pop()!;
    if (visited.has(id)) continue;
    visited.add(id);
    stack.push(...(graph.requiresAdjacency.get(id) ?? []));
  }

  return visited.size;
}

/**
 * Resolves a node's effective type under a basis view: the `basis` override
 * if the node declares one for that view, else its default `type`
 * (ARCHITECTURE.md §2.4).
 */
export function effectiveType(node: TreeNode, basis: Basis): NodeType {
  return node.basis?.[basis]?.type ?? node.type;
}
