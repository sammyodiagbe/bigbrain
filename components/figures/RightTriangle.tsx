/**
 * A labelled right triangle, drawn to scale from its side lengths.
 *
 * Purpose-built SVG rather than a plotting library: this needs a square corner
 * marker and side labels placed outside the shape, which is a diagram concern,
 * not a charting one.
 */

export function RightTriangle({
  a,
  b,
  labelA,
  labelB,
  labelC,
}: {
  /** Vertical leg. */
  a: number;
  /** Horizontal leg. */
  b: number;
  labelA?: string;
  labelB?: string;
  labelC?: string;
}) {
  const maxWidth = 210;
  const maxHeight = 150;
  // Scale so the longer leg fills its axis, keeping the triangle's real shape.
  const scale = Math.min(maxWidth / b, maxHeight / a);
  const width = b * scale;
  const height = a * scale;

  const pad = 34;
  const originX = pad;
  const originY = pad + height;

  const markerSize = Math.min(14, width / 4, height / 4);

  return (
    <svg
      viewBox={`0 0 ${width + pad * 2} ${height + pad * 2}`}
      className="mx-auto h-auto w-full max-w-[280px]"
      role="img"
      aria-label={`Right-angled triangle with legs ${labelA ?? a} and ${labelB ?? b}`}
    >
      <polygon
        points={`${originX},${originY} ${originX + width},${originY} ${originX},${originY - height}`}
        className="fill-accent/10 stroke-foreground"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />

      {/* Square marker at the right angle. */}
      <polyline
        points={`${originX + markerSize},${originY} ${originX + markerSize},${originY - markerSize} ${originX},${originY - markerSize}`}
        className="fill-none stroke-foreground"
        strokeWidth={1.25}
      />

      {/* Vertical leg, labelled to the left. */}
      <text
        x={originX - 10}
        y={originY - height / 2}
        textAnchor="end"
        dominantBaseline="middle"
        className="fill-foreground font-serif text-[15px]"
      >
        {labelA ?? a}
      </text>

      {/* Horizontal leg, labelled below. */}
      <text
        x={originX + width / 2}
        y={originY + 22}
        textAnchor="middle"
        className="fill-foreground font-serif text-[15px]"
      >
        {labelB ?? b}
      </text>

      {/* Hypotenuse, labelled outside the midpoint. */}
      <text
        x={originX + width / 2 + 14}
        y={originY - height / 2 - 10}
        textAnchor="middle"
        className="fill-foreground font-serif text-[15px]"
      >
        {labelC ?? ""}
      </text>
    </svg>
  );
}

/** Renders whichever figure a problem asked for. */
export function Figure({ spec }: { spec: Record<string, unknown> }) {
  if (spec.kind === "right-triangle") {
    return (
      <RightTriangle
        a={Number(spec.a)}
        b={Number(spec.b)}
        labelA={spec.labelA as string | undefined}
        labelB={spec.labelB as string | undefined}
        labelC={spec.labelC as string | undefined}
      />
    );
  }
  return null;
}
