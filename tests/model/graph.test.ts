import { describe, expect, it } from "vitest";
import { buildGraph, isAcyclic, topologicalSort } from "../../src/model/graph";
import { edges, nodes } from "../../src/model/content";
import type { Edge, TreeNode } from "../../src/model/types";

describe("graph invariants", () => {
  it("the real demo content's requires subgraph is acyclic", () => {
    const graph = buildGraph(nodes, edges);
    expect(isAcyclic(graph)).toBe(true);

    const order = topologicalSort(graph);
    expect(order).not.toBeNull();
    // algebra requires nothing; calculus and complex-numbers both require algebra.
    expect(order!.indexOf("algebra")).toBeLessThan(order!.indexOf("calculus"));
    expect(order!.indexOf("algebra")).toBeLessThan(order!.indexOf("complex-numbers"));
  });

  it("rejects a synthetic cycle", () => {
    const syntheticNodes: TreeNode[] = ["a", "b", "c"].map((id) => ({
      id,
      title: id,
      type: "math",
      cluster: "test",
      summary: "",
      body: "",
      resources: [],
      checkpoints: [],
    }));
    const syntheticEdges: Edge[] = [
      { from: "a", to: "b", kind: "requires" },
      { from: "b", to: "c", kind: "requires" },
      { from: "c", to: "a", kind: "requires" }, // closes the cycle
    ];

    const graph = buildGraph(syntheticNodes, syntheticEdges);
    expect(isAcyclic(graph)).toBe(false);
    expect(topologicalSort(graph)).toBeNull();
  });
});
