import { edges, nodes } from "../model/content";

// M0 app shell: proves content loads and the requires-DAG is real data, no
// more. elkjs layout, hand-rolled SVG rendering, basis toggle, and KaTeX/
// markdown body rendering are M1 scope (ARCHITECTURE.md §6).
export function App() {
  const requiresEdges = edges.filter((e) => e.kind === "requires");

  return (
    <main>
      <h1>Physics Technology Tree — M0 skeleton</h1>
      <section>
        <h2>Nodes</h2>
        <ul>
          {nodes.map((node) => (
            <li key={node.id}>
              <strong>{node.title}</strong> ({node.type}) — {node.summary}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Requires edges</h2>
        <ul>
          {requiresEdges.map((edge) => (
            <li key={`${edge.from}->${edge.to}`}>
              {edge.from} → {edge.to}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
