import { marked } from "marked";
import markedKatex from "marked-katex-extension";

// Registered once at module load. `throwOnError: false` per ARCHITECTURE.md
// §6.3 -- a malformed $...$ span renders as an inline error marker, never a
// blank/crashed preview. `nonStandard: true` because the library's default
// "standard" delimiter rule requires the closing $ to be followed by
// whitespace or one of a fixed punctuation set that excludes ';' -- prose
// like "dividing by $a$; then..." would otherwise have its math-span
// boundary detection silently swallow everything up to the NEXT closing $,
// producing garbled output. Content is physics/math prose, not currency, so
// the (opposite) risk of a bare "$" being misread as math is negligible here.
marked.use(markedKatex({ throwOnError: false, nonStandard: true }));

interface ProseProps {
  text: string;
}

// `text` is always first-party content from /content/**, validated by
// validate.py -- never user input. See M1a plan's trust-boundary note: this
// is not the route user-submitted LaTeX takes (that's the future grader/
// LatexInput path in M2), so rendering marked's HTML output directly is safe.
export function Prose({ text }: ProseProps) {
  return <div className="prose" dangerouslySetInnerHTML={{ __html: marked.parse(text, { async: false }) }} />;
}
