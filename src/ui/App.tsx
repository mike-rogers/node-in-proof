import { useEffect, useState } from "react";
import { Map } from "./Map";
import { NodeDetail } from "./NodeDetail";

// Minimal hash-based router per ARCHITECTURE.md §6.1 ("no SSR, no router
// beyond hash-based views"): `#/` (or empty) is the Map, `#/node/<id>` is
// the node detail view.
type Route = { view: "map" } | { view: "node"; id: string };

function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, "");
  const match = path.match(/^\/node\/(.+)$/);
  if (match) return { view: "node", id: decodeURIComponent(match[1]) };
  return { view: "map" };
}

export function App() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // key={route.id} forces a fresh NodeDetail instance per node -- without it,
  // React reuses the same component across a nodeId prop change (same
  // component type, same tree position), so the previously-selected tab
  // would silently carry over to the next node instead of resetting to Learn.
  if (route.view === "node") return <NodeDetail key={route.id} nodeId={route.id} />;
  return <Map />;
}
