import type { ParamSpec } from "./types";

// A deterministic (non-random) representative value for a param, used only
// for read-only statement previews (NodeDetail's Problems tab, pre-M2). This
// is NOT the seeded-RNG sampling the future grader/ECF engine will use for
// actually playing a problem instance -- it exists purely so a preview shows
// a concrete, stable example instead of raw "{{name}}" template syntax.
function representativeValue(spec: ParamSpec): number | string {
  if (spec.set && spec.set.length > 0) return spec.set[0];
  const min = spec.min ?? -5;
  const max = spec.max ?? 5;
  return Math.round((min + max) / 2);
}

/** Replaces every {{name}} in a problem statement with a representative value
 * for that param, per ARCHITECTURE.md §3's "{{param}} interpolation" spec. */
export function previewStatement(statement: string, params: Record<string, ParamSpec>): string {
  return statement.replace(/\{\{(\w+)\}\}/g, (match, name: string) => {
    const spec = params[name];
    if (!spec) return match;
    return String(representativeValue(spec));
  });
}
