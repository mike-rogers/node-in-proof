import type { Graph } from "../model/graph";
import { effectiveType, load } from "../model/graph";
import type { Basis, Edge, TreeNode } from "../model/types";
import type { NodeLayout } from "../model/layout";
import { NODE_STYLES } from "./nodeStyle";

interface DagCanvasProps {
  graph: Graph;
  nodes: TreeNode[];
  edges: Edge[];
  layout: Record<string, NodeLayout>;
  basis: Basis;
  showSupports: boolean;
  showForces: boolean;
}

const EDGE_COLOR: Record<Edge["kind"], string> = {
  requires: "#334155",
  supports: "#2563eb",
  forces: "#dc2626",
};

function centerBottom(l: NodeLayout) {
  return { x: l.x + l.width / 2, y: l.y + l.height };
}

function centerTop(l: NodeLayout) {
  return { x: l.x + l.width / 2, y: l.y };
}

export function DagCanvas({ graph, nodes, edges, layout, basis, showSupports, showForces }: DagCanvasProps) {
  const visibleEdges = edges.filter((e) => {
    if (e.kind === "requires") return true;
    if (e.kind === "supports") return showSupports;
    return showForces;
  });

  const width = Math.max(400, ...Object.values(layout).map((l) => l.x + l.width)) + 40;
  const height = Math.max(300, ...Object.values(layout).map((l) => l.y + l.height)) + 40;

  return (
    <svg width={width} height={height} role="img" aria-label="Requires dependency graph">
      <defs>
        {(["requires", "supports", "forces"] as const).map((kind) => (
          <marker
            key={kind}
            id={`arrow-${kind}`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="8"
            markerHeight="8"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill={EDGE_COLOR[kind]} />
          </marker>
        ))}
      </defs>

      {visibleEdges.map((edge) => {
        const from = layout[edge.from];
        const to = layout[edge.to];
        if (!from || !to) return null;
        const start = centerBottom(from);
        const end = centerTop(to);
        return (
          <line
            key={`${edge.kind}-${edge.from}-${edge.to}`}
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            stroke={EDGE_COLOR[edge.kind]}
            strokeWidth={2}
            strokeDasharray={edge.kind === "requires" ? undefined : "6 4"}
            markerEnd={`url(#arrow-${edge.kind})`}
          />
        );
      })}

      {nodes.map((node) => {
        const l = layout[node.id];
        if (!l) return null;
        const style = NODE_STYLES[effectiveType(node, basis)];
        const nodeLoad = node.type === "postulate" ? load(graph, node.id) : null;

        return (
          <g
            key={node.id}
            transform={`translate(${l.x}, ${l.y})`}
            onClick={() => {
              window.location.hash = `#/node/${node.id}`;
            }}
            style={{ cursor: "pointer" }}
          >
            <rect
              width={l.width}
              height={l.height}
              rx={8}
              fill={style.fill}
              stroke={style.stroke}
              strokeWidth={2}
              strokeDasharray={style.dashed ? "6 4" : undefined}
            />
            <text x={l.width / 2} y={l.height / 2} textAnchor="middle" dominantBaseline="middle" fontSize={13}>
              {node.title}
            </text>
            {nodeLoad !== null && (
              <g transform={`translate(${l.width - 14}, 14)`}>
                <circle r={10} fill="#1e293b" />
                <text textAnchor="middle" dominantBaseline="middle" fontSize={10} fill="white">
                  {nodeLoad}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
