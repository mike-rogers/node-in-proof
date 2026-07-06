import { useState } from "react";
import { nodes, problems } from "../model/content";
import { previewStatement } from "../model/problemPreview";
import { Prose } from "./Prose";

interface NodeDetailProps {
  nodeId: string;
}

type Tab = "learn" | "checkpoints" | "resources" | "codex" | "problems";
const TABS: { id: Tab; label: string }[] = [
  { id: "learn", label: "Learn" },
  { id: "checkpoints", label: "Checkpoints" },
  { id: "resources", label: "Resources" },
  { id: "codex", label: "Codex" },
  { id: "problems", label: "Problems" },
];

export function NodeDetail({ nodeId }: NodeDetailProps) {
  const [tab, setTab] = useState<Tab>("learn");
  const node = nodes.find((n) => n.id === nodeId);

  if (!node) {
    return (
      <main>
        <p>Unknown node: {nodeId}</p>
        <a href="#/">← Back to map</a>
      </main>
    );
  }

  const nodeProblems = problems.filter((p) => p.primaryNode === nodeId);

  return (
    <main>
      <a href="#/">← Back to map</a>
      <h1>{node.title}</h1>
      <p>
        <em>{node.type}</em> — {node.summary}
      </p>

      <nav style={{ display: "flex", gap: "1rem", margin: "1rem 0" }}>
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} disabled={tab === t.id}>
            {t.label}
          </button>
        ))}
      </nav>

      {tab === "learn" && (
        <section>
          <Prose text={node.body} />
          {node.tiers && (
            <dl>
              <dt>T1 — Follow</dt>
              <dd>{node.tiers.t1}</dd>
              <dt>T2 — Reproduce</dt>
              <dd>{node.tiers.t2}</dd>
              <dt>T3 — Wield</dt>
              <dd>{node.tiers.t3}</dd>
            </dl>
          )}
        </section>
      )}

      {tab === "checkpoints" && (
        <section>
          {node.checkpoints.length === 0 && <p>No checkpoints yet.</p>}
          {node.checkpoints.map((cp) => (
            <article key={cp.title}>
              <h3>
                {cp.title} <small>({cp.kind})</small>
              </h3>
              <Prose text={cp.body} />
            </article>
          ))}
        </section>
      )}

      {tab === "resources" && (
        <section>
          {node.resources.length === 0 && <p>No resources yet.</p>}
          <ul>
            {node.resources.map((r) => (
              <li key={r.url}>
                <a href={r.url} target="_blank" rel="noreferrer">
                  {r.title}
                </a>{" "}
                <small>
                  ({r.kind}
                  {r.tier ? `, T${r.tier}` : ""})
                </small>
                {r.note && <p>{r.note}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === "codex" && (
        <section>
          <p>No codex entries yet — the drama layer lands in M4.</p>
        </section>
      )}

      {tab === "problems" && (
        <section>
          {nodeProblems.length === 0 && <p>No problems yet.</p>}
          {[1, 2, 3].map((tier) => {
            const tierProblems = nodeProblems.filter((p) => p.tier === tier);
            if (tierProblems.length === 0) return null;
            return (
              <div key={tier}>
                <h3>Tier {tier}</h3>
                {tierProblems.map((p) => (
                  <article key={p.id}>
                    <Prose text={previewStatement(p.statement, p.params)} />
                    {p.kind === "concept-mcq" && p.choices && (
                      <ul>
                        {p.choices.map((c) => (
                          <li key={c.latex}>
                            <Prose text={`$${c.latex}$`} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            );
          })}
          <p>
            <small>Read-only preview — interactive problem-solving and grading land in M2.</small>
          </p>
        </section>
      )}
    </main>
  );
}
