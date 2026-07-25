/**
 * Answer checking.
 *
 * The goal is not just a boolean. A learner who writes the right number with
 * the wrong unit, or who is off by exactly a factor of two, has made a
 * *specific* mistake, and saying which one is most of the teaching value this
 * app can offer. So every rejection carries a diagnosis.
 *
 * Note: `mathjs` is a large dependency. That is acceptable here because it does
 * three genuinely hard things — implicit multiplication (`2(x+1)`), unit algebra
 * (`300 cm/s` vs `3 m/s`), and safe expression evaluation — and this app runs
 * locally rather than over a metered network.
 */

import { evaluate, isSymbolNode, parse, Unit } from "mathjs";
import type { Answer } from "./types";

export type VerdictKind =
  | "correct"
  | "incorrect"
  | "unparseable"
  | "blank"
  | "missing-unit"
  | "wrong-unit"
  | "wrong-dimension"
  | "sign-error"
  | "factor-off"
  | "close";

export type Verdict = {
  correct: boolean;
  kind: VerdictKind;
  /** Shown to the learner. One sentence, no jargon, never reveals the answer. */
  message: string;
};

const CORRECT: Verdict = { correct: true, kind: "correct", message: "Correct." };

/** Default relative tolerance: 0.1%, which forgives rounding but not sloppiness. */
const DEFAULT_TOLERANCE = 1e-3;

/**
 * Normalizes the many ways a person types the same mathematics.
 *
 * Deliberately does *not* lowercase: units are case-sensitive, and `mA`
 * (milliamp) and `MA` (megaamp) differ by nine orders of magnitude.
 */
export function normalize(input: string): string {
  return input
    .trim()
    // Unicode operators and symbols people paste or type on a phone keyboard.
    .replace(/[−‒–—]/g, "-") // minus, figure/en/em dash
    .replace(/[×⋅·]/g, "*") // × ⋅ ·
    .replace(/÷/g, "/")
    .replace(/π|∏/g, "pi")
    .replace(/∞/g, "Infinity")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    // `√` needs parentheses to survive parsing: `√2` alone becomes `sqrt2`,
    // which reads as an undefined symbol rather than a square root.
    .replace(/√\s*\(/g, "sqrt(")
    .replace(/√\s*(\d+(?:\.\d+)?|[a-zA-Z]\w*)/g, "sqrt($1)")
    .replace(/√/g, "sqrt")
    // `**` is the programmer's exponent; mathjs wants `^`.
    .replace(/\*\*/g, "^")
    // Thousands separators, but only between digits, so `1,5` stays suspicious.
    // The lookahead consumes only the comma, so runs like `1,000,000` collapse
    // in a single pass.
    .replace(/(\d),(?=\d{3}(?:\D|$))/g, "$1")
    // Trailing punctuation from copy-paste or sentence habit.
    .replace(/[.,;]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function checkAnswer(rawInput: string, answer: Answer): Verdict {
  const input = normalize(rawInput);
  if (!input) {
    return { correct: false, kind: "blank", message: "Enter an answer first." };
  }

  switch (answer.kind) {
    case "number":
      return checkNumber(input, answer);
    case "expression":
      return checkExpression(input, answer);
    case "exact":
      return checkExact(input, answer);
  }
}

function checkNumber(
  input: string,
  answer: Extract<Answer, { kind: "number" }>,
): Verdict {
  let value: unknown;
  try {
    value = evaluate(input);
  } catch {
    return unparseable();
  }

  if (answer.unit) return checkWithUnit(value, answer.unit, answer);

  // No unit expected. A unit-bearing answer is still worth grading on its
  // number — the learner may simply have annotated a dimensionless quantity.
  const numeric =
    value instanceof Unit ? unitValueOrNull(value) : typeof value === "number" ? value : null;

  if (numeric === null || !Number.isFinite(numeric)) return unparseable();
  return compareNumbers(numeric, answer.value, answer.tolerance);
}

function checkWithUnit(
  value: unknown,
  expectedUnit: string,
  answer: Extract<Answer, { kind: "number" }>,
): Verdict {
  const expected = new Unit(answer.value, expectedUnit);

  if (!(value instanceof Unit)) {
    if (typeof value !== "number") return unparseable();

    // The prompt already names the unit, so a bare number is read as being in
    // it. Only problems that opt into `requireUnit` insist on it being typed.
    if (!answer.requireUnit) return compareNumbers(value, answer.value, answer.tolerance);

    if (withinTolerance(value, answer.value, answer.tolerance)) {
      return {
        correct: false,
        kind: "missing-unit",
        message: `Right number, but this one wants the unit too — try writing it in ${expectedUnit}.`,
      };
    }
    return {
      correct: false,
      kind: "missing-unit",
      message: `This answer needs a unit (something in ${expectedUnit}).`,
    };
  }

  if (!value.equalBase(expected)) {
    return {
      correct: false,
      kind: "wrong-dimension",
      message: `That unit measures the wrong kind of quantity — the answer should be in ${expectedUnit}.`,
    };
  }

  // Same dimension, so convert and compare magnitudes.
  const given = value.toNumber(expectedUnit);
  const verdict = compareNumbers(given, answer.value, answer.tolerance);

  if (!verdict.correct && verdict.kind === "factor-off") {
    // A clean power-of-ten factor with correct dimensions is almost always a
    // prefix slip (mA for A, cm for m) rather than an arithmetic error.
    const ratio = given / answer.value;
    if (isPowerOfTen(ratio)) {
      return {
        correct: false,
        kind: "wrong-unit",
        message: `Right digits, wrong scale — check the unit prefix against ${expectedUnit}.`,
      };
    }
  }
  return verdict;
}

function compareNumbers(given: number, expected: number, tolerance?: number): Verdict {
  if (withinTolerance(given, expected, tolerance)) return CORRECT;

  if (expected !== 0 && given === -expected) {
    return {
      correct: false,
      kind: "sign-error",
      message: "Right magnitude, wrong sign.",
    };
  }

  if (expected !== 0 && given !== 0) {
    const ratio = given / expected;
    for (const factor of [2, 3, 0.5, 1 / 3, 10, 0.1, 100, 0.01]) {
      if (Math.abs(ratio - factor) < 1e-6) {
        return {
          correct: false,
          kind: "factor-off",
          message: `Off by a factor of ${formatFactor(ratio)}.`,
        };
      }
    }
    // Near-misses usually mean the method was right and the execution slipped.
    // Which slip it was depends on the kind of answer: there is no rounding to
    // blame in `9 x 8`, so integer answers get arithmetic advice instead.
    if (Math.abs(ratio - 1) < 0.05) {
      return {
        correct: false,
        kind: "close",
        message: Number.isInteger(expected)
          ? "Very close — recheck the arithmetic."
          : "Very close — check your rounding, and carry more digits through the working.",
      };
    }
  }

  return { correct: false, kind: "incorrect", message: "Not quite." };
}

/**
 * Compares two expressions by evaluating both at random points.
 *
 * This accepts any algebraically equivalent form — `2(x+1)`, `2x+2`, `2*x + 2`
 * — without needing a computer algebra system. Points where either side is
 * undefined (division by zero, log of a negative) are skipped rather than
 * counted as disagreement.
 */
function checkExpression(
  input: string,
  answer: Extract<Answer, { kind: "expression" }>,
): Verdict {
  let userNode, refNode;
  try {
    userNode = parse(input);
  } catch {
    return unparseable();
  }
  try {
    refNode = parse(answer.value);
  } catch {
    // A broken reference is our bug, not the learner's; never blame the user.
    throw new Error(`Malformed reference answer: ${answer.value}`);
  }

  // An answer that names variables the problem never mentioned is wrong even
  // if it happens to agree at the sampled points.
  const allowed = new Set(answer.vars);
  const used = new Set(
    userNode
      // A function call puts its own name in a symbol node at path `fn`.
      // Excluding those keeps `sin(x)` from reading as a variable named `sin`.
      .filter((node, path) => isSymbolNode(node) && path !== "fn")
      .filter(isSymbolNode)
      .map((node) => node.name),
  );
  const unknown = [...used].filter((name) => !allowed.has(name) && !isKnownConstant(name));
  if (unknown.length > 0) {
    return {
      correct: false,
      kind: "incorrect",
      message: `Unexpected symbol: ${unknown[0]}. Answer in terms of ${answer.vars.join(", ") || "numbers"}.`,
    };
  }

  if (answer.vars.length === 0) {
    // No free variables — a single evaluation decides it.
    try {
      const given = userNode.evaluate({});
      const expected = refNode.evaluate({});
      if (typeof given !== "number" || typeof expected !== "number") return unparseable();
      return compareNumbers(given, expected);
    } catch {
      return unparseable();
    }
  }

  let agreements = 0;
  let usableSamples = 0;
  // Deterministic sample points, offset to avoid landing on 0/1 where many
  // wrong expressions coincidentally agree with the right one.
  const offsets = [0.317, 1.414, 2.236, -0.618, 3.142, -1.732, 4.669, 0.577];

  for (const offset of offsets) {
    const scope: Record<string, number> = {};
    answer.vars.forEach((name, i) => {
      scope[name] = offset + i * 0.911;
    });

    let given: unknown, expected: unknown;
    try {
      given = userNode.evaluate(scope);
      expected = refNode.evaluate(scope);
    } catch {
      continue; // Undefined at this point for one side; not evidence either way.
    }
    if (typeof given !== "number" || typeof expected !== "number") continue;
    if (!Number.isFinite(given) || !Number.isFinite(expected)) continue;

    usableSamples++;
    const scale = Math.max(1, Math.abs(expected));
    if (Math.abs(given - expected) <= 1e-9 * scale) agreements++;
  }

  if (usableSamples < 3) {
    return {
      correct: false,
      kind: "unparseable",
      message: "That expression could not be evaluated — check for a typo.",
    };
  }
  if (agreements === usableSamples) return CORRECT;

  // Agreeing at some points but not others means a genuinely different
  // function that happens to intersect the right one.
  return {
    correct: false,
    kind: "incorrect",
    message:
      agreements > 0
        ? "That matches at some values but not all — it is not the same expression."
        : "Not quite.",
  };
}

function checkExact(input: string, answer: Extract<Answer, { kind: "exact" }>): Verdict {
  const strip = (s: string) => s.replace(/\s+/g, "").toLowerCase();
  if (strip(input) === strip(normalize(answer.value))) return CORRECT;
  return { correct: false, kind: "incorrect", message: "Not quite." };
}

function withinTolerance(given: number, expected: number, tolerance?: number): boolean {
  if (!Number.isFinite(given)) return false;
  // A relative tolerance is meaningless at zero. An answer of exactly zero is
  // also almost always exact rather than rounded, so the absolute fallback is
  // far tighter than the default relative tolerance would be.
  if (expected === 0) return Math.abs(given) <= (tolerance ?? 1e-9);
  return Math.abs(given - expected) <= Math.abs(expected) * (tolerance ?? DEFAULT_TOLERANCE);
}

function unitValueOrNull(value: Unit): number | null {
  try {
    // A dimensionless Unit still carries a number; anything else is not comparable.
    return value.toNumber();
  } catch {
    return null;
  }
}

function isPowerOfTen(ratio: number): boolean {
  if (!Number.isFinite(ratio) || ratio <= 0) return false;
  const log = Math.log10(Math.abs(ratio));
  return Math.abs(log - Math.round(log)) < 1e-9 && Math.round(log) !== 0;
}

function isKnownConstant(name: string): boolean {
  return ["pi", "e", "tau", "i", "Infinity"].includes(name);
}

function formatFactor(ratio: number): string {
  if (ratio > 1) return String(Number(ratio.toFixed(4)));
  const inverse = 1 / ratio;
  return `1/${Number(inverse.toFixed(4))}`;
}

function unparseable(): Verdict {
  return {
    correct: false,
    kind: "unparseable",
    message: "That could not be read as a number or expression — check for a typo.",
  };
}
