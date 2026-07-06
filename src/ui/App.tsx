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

  if (route.view === "node") return <NodeDetail nodeId={route.id} />;
  return <Map />;
}
