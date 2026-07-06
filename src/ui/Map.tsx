import { useEffect, useState } from "react";
import { buildGraph } from "../model/graph";
import { computeLayout, type NodeLayout } from "../model/layout";
import { edges, nodes } from "../model/content";
import { useUiStore } from "../store/uiStore";
import { DagCanvas } from "./DagCanvas";

export function Map() {
  const basis = useUiStore((s) => s.basis);
  const setBasis = useUiStore((s) => s.setBasis);
  const [showSupports, setShowSupports] = useState(false);
  const [showForces, setShowForces] = useState(false);
  const [layout, setLayout] = useState<Record<string, NodeLayout> | null>(null);

  const graph = buildGraph(nodes, edges);
  const requiresEdges = edges.filter((e) => e.kind === "requires");

  useEffect(() => {
    let cancelled = false;
    computeLayout(nodes, requiresEdges).then((result) => {
      if (!cancelled) setLayout(result);
    });
    return () => {
      cancelled = true;
    };
    // nodes/requiresEdges are module-level static content for M0/M1a; this
    // effect only needs to run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main>
      <h1>Physics Technology Tree</h1>
      <div style={{ display: "flex", gap: "1.5rem", marginBottom: "1rem" }}>
        <label>
          Basis:{" "}
          <select value={basis} onChange={(e) => setBasis(e.target.value as typeof basis)}>
            <option value="historical">Historical</option>
            <option value="modern">Modern</option>
          </select>
        </label>
        <label>
          <input type="checkbox" checked={showSupports} onChange={(e) => setShowSupports(e.target.checked)} />{" "}
          Show supports edges
        </label>
        <label>
          <input type="checkbox" checked={showForces} onChange={(e) => setShowForces(e.target.checked)} /> Show
          forces edges
        </label>
      </div>
      {layout ? (
        <DagCanvas
          graph={graph}
          nodes={nodes}
          edges={edges}
          layout={layout}
          basis={basis}
          showSupports={showSupports}
          showForces={showForces}
        />
      ) : (
        <p>Computing layout…</p>
      )}
    </main>
  );
}
