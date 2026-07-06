import { describe, expect, it } from "vitest";
import { buildGraph, effectiveType, isAcyclic, load, topologicalSort } from "../../src/model/graph";
import { edges, nodes } from "../../src/model/content";
import type { Edge, TreeNode } from "../../src/model/types";

function makeNode(id: string, overrides: Partial<TreeNode> = {}): TreeNode {
  return {
    id,
    title: id,
    type: "math",
    cluster: "test",
    summary: "",
    body: "",
    resources: [],
    checkpoints: [],
    ...overrides,
  };
}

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

describe("load()", () => {
  it("counts distinct descendants over a synthetic 4-level chain with a fork", () => {
    // a -> b -> c -> d
    //       \-> e
    const syntheticNodes = ["a", "b", "c", "d", "e"].map((id) => makeNode(id));
    const syntheticEdges: Edge[] = [
      { from: "a", to: "b", kind: "requires" },
      { from: "b", to: "c", kind: "requires" },
      { from: "c", to: "d", kind: "requires" },
      { from: "b", to: "e", kind: "requires" },
    ];
    const graph = buildGraph(syntheticNodes, syntheticEdges);

    expect(load(graph, "a")).toBe(4); // b, c, d, e
    expect(load(graph, "b")).toBe(3); // c, d, e
    expect(load(graph, "c")).toBe(1); // d
    expect(load(graph, "d")).toBe(0);
    expect(load(graph, "e")).toBe(0);
  });

  it("real demo content: algebra's load covers everything but the isolated methodological postulate", () => {
    const graph = buildGraph(nodes, edges);
    // algebra reaches every other node except observables-only, which has no
    // requires edges yet (M1b stage 2) -- 17 nodes total, so 15 descendants.
    expect(load(graph, "algebra")).toBe(15);
    // calculus -> probability-stddev, fourier-analysis, harmonic-oscillator,
    // and transitively the rest of the trunk plus the quantum evidence/
    // postulate stage hanging off it (everything except algebra,
    // complex-numbers, and observables-only).
    expect(load(graph, "calculus")).toBe(13);
  });
});

describe("effectiveType()", () => {
  it("falls back to the default type when no basis override exists", () => {
    const node = makeNode("plain", { type: "concept" });
    expect(effectiveType(node, "historical")).toBe("concept");
    expect(effectiveType(node, "modern")).toBe("concept");
  });

  it("resolves the basis-specific override when present", () => {
    // Mirrors ARCHITECTURE.md §2.4's flagship example: de Broglie is a
    // postulate historically, a theorem under modern (minimal-axiom) basis.
    const node = makeNode("de-broglie-like", {
      type: "postulate",
      basis: {
        modern: { type: "math", note: "derivable from Schrodinger's axioms" },
      },
    });
    expect(effectiveType(node, "historical")).toBe("postulate");
    expect(effectiveType(node, "modern")).toBe("math");
  });
});
