import { describe, expect, it } from "vitest";
import { edges, misconceptions, nodes, problems } from "../../src/model/content";

describe("content loader", () => {
  it("loads the M0 + M1b (all 4 stages) demo content in the expected shape", () => {
    expect(nodes).toHaveLength(24);
    expect(edges).toHaveLength(47);
    expect(problems).toHaveLength(65);
    expect(misconceptions.length).toBeGreaterThan(0);
  });

  it("every edge endpoint resolves to a real node id", () => {
    const nodeIds = new Set(nodes.map((n) => n.id));
    for (const edge of edges) {
      expect(nodeIds.has(edge.from)).toBe(true);
      expect(nodeIds.has(edge.to)).toBe(true);
    }
  });

  it("every problem's primaryNode resolves to a real node id", () => {
    const nodeIds = new Set(nodes.map((n) => n.id));
    for (const problem of problems) {
      expect(nodeIds.has(problem.primaryNode)).toBe(true);
    }
  });

  it("every problem is verified (verify_problems.py has run)", () => {
    for (const problem of problems) {
      expect(problem.verified).toBe(true);
    }
  });
});
