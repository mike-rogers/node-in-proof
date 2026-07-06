import { describe, expect, it } from "vitest";
import { previewStatement } from "../../src/model/problemPreview";

describe("previewStatement()", () => {
  it("substitutes a set-based param with its first listed value", () => {
    const result = previewStatement("A Gaussian packet has spread sigma={{sigma}}.", {
      sigma: { set: [1, 2, 3, 4, 5] },
    });
    expect(result).toBe("A Gaussian packet has spread sigma=1.");
  });

  it("substitutes a min/max-based param with the rounded midpoint", () => {
    const result = previewStatement("Solve ax+b=c, given a={{a}}, b={{b}}.", {
      a: { min: -9, max: 9 },
      b: { min: 0, max: 10 },
    });
    expect(result).toBe("Solve ax+b=c, given a=0, b=5.");
  });

  it("leaves an unrecognized placeholder untouched", () => {
    const result = previewStatement("Value: {{unknown}}", {});
    expect(result).toBe("Value: {{unknown}}");
  });

  it("is a no-op when the statement has no placeholders", () => {
    const result = previewStatement("What is i^2?", {});
    expect(result).toBe("What is i^2?");
  });
});
