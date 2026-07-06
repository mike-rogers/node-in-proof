import type { Edge, Misconception, ProblemTemplate, TreeNode } from "./types";

// Static glob import: works identically in dev and the production bundle,
// no runtime fetch needed. Per ARCHITECTURE.md §6.1, content is trusted in
// prod (CI already validated it) and only ajv-validated here in dev mode.
const nodeModules = import.meta.glob<{ default: TreeNode[] }>("../../content/nodes/*.json", { eager: true });
const edgeModules = import.meta.glob<{ default: Edge[] }>("../../content/edges.json", { eager: true });
const misconceptionModules = import.meta.glob<{ default: Misconception[] }>("../../content/misconceptions.json", {
  eager: true,
});
const problemModules = import.meta.glob<{ default: ProblemTemplate[] }>("../../content/problems/**/*.json", {
  eager: true,
});
const schemaModules = import.meta.glob<{ default: object }>("../../content/schema/*.schema.json", { eager: true });

export const nodes: TreeNode[] = Object.values(nodeModules).flatMap((m) => m.default);
export const edges: Edge[] = Object.values(edgeModules).flatMap((m) => m.default);
export const misconceptions: Misconception[] = Object.values(misconceptionModules).flatMap((m) => m.default);
export const problems: ProblemTemplate[] = Object.values(problemModules).flatMap((m) => m.default);

if (import.meta.env.DEV) {
  void validateContentInDev();
}

function schemaNameFor(path: string): string {
  return path.split("/").pop() ?? path;
}

async function validateContentInDev(): Promise<void> {
  // Our schemas declare draft 2020-12 ($schema); ajv's default export only
  // understands draft-07 out of the box, so use the 2020 build.
  const { default: Ajv2020 } = await import("ajv/dist/2020");
  const ajv = new Ajv2020({ allErrors: true, strict: false });

  const schemas = Object.fromEntries(
    Object.entries(schemaModules).map(([path, mod]) => [schemaNameFor(path), mod.default])
  );

  const checks: Array<[string, object, unknown[]]> = [
    ["node.schema.json", schemas["node.schema.json"], nodes],
    ["edge.schema.json", schemas["edge.schema.json"], edges],
    ["misconception.schema.json", schemas["misconception.schema.json"], misconceptions],
    ["problem.schema.json", schemas["problem.schema.json"], problems],
  ];

  for (const [name, schema, instances] of checks) {
    const validate = ajv.compile(schema);
    for (const instance of instances) {
      if (!validate(instance)) {
        console.error(`[content] ${name} validation failed:`, validate.errors, instance);
      }
    }
  }
}
