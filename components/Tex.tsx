/**
 * KaTeX rendering.
 *
 * `katex.renderToString` is pure and has no browser dependencies, so these stay
 * Server Components: the math is present in the initial HTML, there is nothing
 * to hydrate, and no layout shift as a client library boots. That is also why
 * this calls KaTeX directly rather than using `react-katex` — the wrapper adds
 * a `prop-types` dependency and a client boundary for no gain here.
 *
 * The stylesheet is imported once in `app/layout.tsx`.
 */

import katex from "katex";

const KATEX_OPTIONS = {
  // A malformed expression should show up as red source text in place, not
  // take down the whole problem page.
  throwOnError: false,
  errorColor: "var(--color-error)",
  strict: false,
  // Emit MathML alongside HTML so screen readers and copy-paste both work.
  output: "htmlAndMathml",
} as const;

export function Tex({
  children,
  display = false,
  className,
}: {
  children: string;
  display?: boolean;
  className?: string;
}) {
  const html = katex.renderToString(children, { ...KATEX_OPTIONS, displayMode: display });

  const Wrapper = display ? "div" : "span";
  return (
    <Wrapper
      className={className}
      // KaTeX output is generated from our own problem definitions, not user
      // input, and KaTeX escapes the source text it echoes back on error.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * Splits a string on `$...$` (inline) and `$$...$$` (display) and renders the
 * math segments with KaTeX, leaving the prose as text. This is the format
 * problem generators write their prompts and solution steps in.
 *
 * Escaped `\$` is treated as a literal dollar sign so currency in a word
 * problem doesn't open a math span.
 */
export function MathText({ children, className }: { children: string; className?: string }) {
  return <span className={className}>{parseSegments(children).map(renderSegment)}</span>;
}

type Segment =
  | { type: "text"; value: string }
  | { type: "bold"; value: string }
  | { type: "math"; value: string; display: boolean };

/** Exported for unit tests. */
export function parseSegments(input: string): Segment[] {
  const segments: Segment[] = [];
  let text = "";
  let i = 0;

  const flushText = () => {
    if (text) {
      segments.push({ type: "text", value: text });
      text = "";
    }
  };

  while (i < input.length) {
    const char = input[i];

    if (char === "\\" && input[i + 1] === "$") {
      text += "$";
      i += 2;
      continue;
    }

    // `**emphasis**` outside of math. Problem statements use it to mark the
    // word that changes the answer — "the **larger** root" — so rendering it
    // literally loses the emphasis exactly where it matters most.
    if (char === "*" && input[i + 1] === "*") {
      const end = input.indexOf("**", i + 2);
      if (end !== -1) {
        flushText();
        segments.push({ type: "bold", value: input.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }

    if (char === "$") {
      const display = input[i + 1] === "$";
      const delimiter = display ? "$$" : "$";
      const start = i + delimiter.length;
      const end = input.indexOf(delimiter, start);

      // An unclosed delimiter is a typo in a generator, not math. Emit it as
      // literal text so the problem is still readable and the bug is visible.
      if (end === -1) {
        text += char;
        i++;
        continue;
      }

      flushText();
      segments.push({ type: "math", value: input.slice(start, end), display });
      i = end + delimiter.length;
      continue;
    }

    text += char;
    i++;
  }

  flushText();
  return segments;
}

function renderSegment(segment: Segment, index: number) {
  if (segment.type === "text") {
    return <span key={index}>{segment.value}</span>;
  }
  if (segment.type === "bold") {
    return (
      <strong key={index} className="font-semibold">
        {segment.value}
      </strong>
    );
  }
  return (
    <Tex key={index} display={segment.display}>
      {segment.value}
    </Tex>
  );
}
