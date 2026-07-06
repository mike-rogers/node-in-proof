import { describe, expect, it } from "vitest";
import { computeLayout } from "../../src/model/layout";
import { edges, nodes } from "../../src/model/content";

describe("computeLayout()", () => {
  it("resolves a finite, positive position/size for every real demo node", async () => {
    const requiresEdges = edges.filter((e) => e.kind === "requires");
    const layout = await computeLayout(nodes, requiresEdges);

    expect(Object.keys(layout).sort()).toEqual(["algebra", "calculus", "complex-numbers"].sort());

    for (const node of nodes) {
      const l = layout[node.id];
      expect(l).toBeDefined();
      expect(Number.isFinite(l.x)).toBe(true);
      expect(Number.isFinite(l.y)).toBe(true);
      expect(l.width).toBeGreaterThan(0);
      expect(l.height).toBeGreaterThan(0);
    }

    // algebra requires -> calculus and -> complex-numbers, layered top-down:
    // algebra should sit strictly above both of its children.
    expect(layout.algebra.y).toBeLessThan(layout.calculus.y);
    expect(layout.algebra.y).toBeLessThan(layout["complex-numbers"].y);
  });
});
