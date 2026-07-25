/**
 * Day 1: the placement test.
 *
 * Ten problems climbing from single-digit multiplication to a derivative. The
 * point is not to score well — it is to find the highest rung where the work is
 * still comfortable, so days 2-100 can start there instead of wasting a fortnight
 * on material already known.
 *
 * Each slot is pinned to a rung of the ladder. The learner's results map back to
 * an entry index (see `placementResult`).
 */

import type { Generator, Problem } from "../types";
import type { Rng } from "../rng";
import { rungIndex } from "../ladder";

type Slot = {
  /** Ladder rung this problem tests. */
  rung: string;
  generate: Generator;
};

/** Builds a Problem, filling in the fields every generator repeats. */
function make(
  rung: string,
  day: number,
  index: number,
  fields: Omit<Problem, "id" | "day" | "index" | "topic" | "subject">,
): Problem {
  return {
    id: `${day}-${index}`,
    day,
    index,
    topic: rung,
    subject: "math",
    ...fields,
  };
}

export const PLACEMENT_SLOTS: readonly Slot[] = [
  // 1 — Multiplication.
  {
    rung: "arith.multiplication",
    generate: (rng, day, index) => {
      const a = rng.int(6, 9);
      const b = rng.int(6, 9);
      return make("arith.multiplication", day, index, {
        prompt: `Compute $${a} \\times ${b}$.`,
        answer: { kind: "number", value: a * b },
        solution: [
          `Multiplying by $10$ is the easy anchor, so start there: $${a} \\times 10 = ${a * 10}$.`,
          `$${b}$ is $${10 - b}$ less than $10$, so subtract $${a} \\times ${10 - b} = ${a * (10 - b)}$.`,
          `$${a * 10} - ${a * (10 - b)} = ${a * b}$.`,
        ],
      });
    },
  },

  // 2 — Subtracting a negative.
  {
    rung: "arith.negatives",
    generate: (rng, day, index) => {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      return make("arith.negatives", day, index, {
        prompt: `Compute $-${a} - (-${b})$.`,
        answer: { kind: "number", value: -a + b },
        solution: [
          `Two signs sit side by side: $- (-${b})$.`,
          `Subtracting a negative is the same as adding, so the pair collapses to a single $+$.`,
          `The expression becomes $-${a} + ${b}$.`,
          `Starting at $-${a}$ and counting ${b} to the right lands on $${-a + b}$.`,
        ],
        hint: "Two minus signs in a row make a plus.",
      });
    },
  },

  // 3 — Order of operations.
  {
    rung: "arith.order-of-ops",
    generate: (rng, day, index) => {
      const a = rng.int(2, 9);
      const b = rng.int(2, 6);
      const c = rng.int(2, 6);
      return make("arith.order-of-ops", day, index, {
        prompt: `Compute $${a} + ${b} \\times ${c}$.`,
        answer: { kind: "number", value: a + b * c },
        solution: [
          `Multiplication happens before addition.`,
          `$${b} \\times ${c} = ${b * c}$`,
          `$${a} + ${b * c} = ${a + b * c}$`,
        ],
        hint: "Which operation comes first?",
      });
    },
  },

  // 4 — Adding fractions with unlike denominators.
  {
    rung: "arith.fractions",
    generate: (rng, day, index) => {
      const b = rng.choice([3, 4, 6, 8]);
      const d = rng.choice([2, 3, 4]);
      const denominator = b * d;
      const value = 1 / b + 1 / d;
      return make("arith.fractions", day, index, {
        prompt: `Compute $\\frac{1}{${b}} + \\frac{1}{${d}}$. Give a fraction or a decimal.`,
        answer: { kind: "number", value },
        solution: [
          `Put both over a common denominator of $${denominator}$:`,
          `$\\frac{1}{${b}} = \\frac{${d}}{${denominator}}$ and $\\frac{1}{${d}} = \\frac{${b}}{${denominator}}$`,
          `$\\frac{${d}}{${denominator}} + \\frac{${b}}{${denominator}} = \\frac{${b + d}}{${denominator}}$`,
        ],
        hint: "You need a common denominator before you can add.",
      });
    },
  },

  // 5 — Evaluating an expression.
  {
    rung: "algebra.evaluate",
    generate: (rng, day, index) => {
      const a = rng.int(2, 6);
      const b = rng.int(1, 9);
      const x = rng.int(3, 8);
      return make("algebra.evaluate", day, index, {
        prompt: `Evaluate $${a}x + ${b}$ when $x = ${x}$.`,
        answer: { kind: "number", value: a * x + b },
        solution: [
          `Substituting means replacing every $x$ with its value, then evaluating.`,
          `$${a}x$ means $${a} \\times x$, so with $x = ${x}$ it becomes $${a} \\times ${x}$.`,
          `Multiplication comes before addition: $${a} \\times ${x} = ${a * x}$.`,
          `Then add: $${a * x} + ${b} = ${a * x + b}$.`,
        ],
      });
    },
  },

  // 6 — Multi-step linear equation.
  {
    rung: "algebra.multi-step",
    generate: (rng, day, index) => {
      const a = rng.int(2, 6);
      const x = rng.int(2, 9);
      const b = rng.int(1, 9);
      const c = a * x + b;
      return make("algebra.multi-step", day, index, {
        prompt: `Solve for $x$: $${a}x + ${b} = ${c}$.`,
        answer: { kind: "number", value: x },
        solution: [
          `Isolate $x$ by undoing the operations in reverse: the $+ ${b}$ comes off first, then the $\\times ${a}$.`,
          `Subtract $${b}$ from **both** sides to keep the equation balanced: $${a}x = ${c} - ${b} = ${c - b}$.`,
          `Now $x$ is multiplied by $${a}$, so divide both sides by $${a}$: $x = \\frac{${c - b}}{${a}}$.`,
          `$x = ${x}$.`,
          `Check: $${a}(${x}) + ${b} = ${c}$. ✓`,
        ],
        hint: "Undo the addition first, then the multiplication.",
      });
    },
  },

  // 7 — Expanding a product of binomials.
  {
    rung: "algebra.expanding",
    generate: (rng, day, index) => {
      const p = rng.int(2, 5);
      const q = rng.int(2, 5);
      // (x + p)(x - q) = x^2 + (p-q)x - pq
      const linear = p - q;
      const constant = -p * q;
      // `1x` and `-1x` are correct but read as sloppy handwriting, so the
      // coefficient is dropped when it is 1.
      const magnitude = Math.abs(linear) === 1 ? "" : String(Math.abs(linear));
      const linearTerm =
        linear === 0 ? "" : `${linear > 0 ? " + " : " - "}${magnitude}x`;
      return make("algebra.expanding", day, index, {
        prompt: `Expand $(x + ${p})(x - ${q})$. Write your answer as a polynomial in $x$.`,
        answer: { kind: "expression", value: `x^2 + ${linear}*x + ${constant}`, vars: ["x"] },
        solution: [
          `Multiply every term in the first bracket by every term in the second:`,
          `$x \\cdot x = x^2$, $x \\cdot (-${q}) = -${q}x$, $${p} \\cdot x = ${p}x$, $${p} \\cdot (-${q}) = ${constant}$`,
          `Collect the $x$ terms: $x^2${linearTerm} ${constant < 0 ? "-" : "+"} ${Math.abs(constant)}$`,
        ],
        hint: "Every term in the first bracket multiplies every term in the second.",
      });
    },
  },

  // 8 — Quadratic, asked as a root so it grades cleanly.
  {
    rung: "algebra.factoring",
    generate: (rng, day, index) => {
      // (x + p)(x + q) = 0 with distinct positive p, q gives roots -p, -q.
      const [p, q] = rng.sample([2, 3, 4, 5, 6], 2).sort((m, n) => m - n);
      const sum = p + q;
      const product = p * q;
      // Roots are -p and -q; the larger (less negative) is -p since p < q.
      return make("algebra.factoring", day, index, {
        prompt: `Solve $x^2 + ${sum}x + ${product} = 0$. Give the **larger** of the two roots.`,
        answer: { kind: "number", value: -p },
        solution: [
          `Find two numbers multiplying to $${product}$ and adding to $${sum}$: $${p}$ and $${q}$.`,
          `So $x^2 + ${sum}x + ${product} = (x + ${p})(x + ${q})$.`,
          `The roots are $x = -${p}$ and $x = -${q}$; the larger is $-${p}$.`,
        ],
        hint: "Look for two numbers that multiply to the constant and add to the middle coefficient.",
      });
    },
  },

  // 9 — Pythagoras.
  {
    rung: "geom.pythagoras",
    generate: (rng, day, index) => {
      const [a, b, c] = rng.choice([
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
        [8, 15, 17],
      ]);
      return make("geom.pythagoras", day, index, {
        prompt: `A right-angled triangle has legs of length $${a}$ and $${b}$. Find the length of the hypotenuse.`,
        figure: { kind: "right-triangle", a, b, c, labelA: String(a), labelB: String(b), labelC: "?" },
        answer: { kind: "number", value: c },
        solution: [
          `By Pythagoras, $c^2 = a^2 + b^2$.`,
          `$c^2 = ${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}$`,
          `$c = \\sqrt{${c * c}} = ${c}$`,
        ],
        hint: "The square of the hypotenuse equals the sum of the squares of the other two sides.",
      });
    },
  },

  // 10 — A derivative, the top of the placement range.
  {
    rung: "calc.derivatives",
    generate: (rng, day, index) => {
      const n = rng.int(2, 5);
      const k = rng.int(2, 6);
      return make("calc.derivatives", day, index, {
        prompt: `Differentiate $y = ${k}x^{${n}}$ with respect to $x$. Give $\\frac{dy}{dx}$ in terms of $x$.`,
        answer: { kind: "expression", value: `${k * n}*x^${n - 1}`, vars: ["x"] },
        // `x^1` is correct but reads as unfinished working, so it is written `x`.
        solution: [
          `The power rule: $\\frac{d}{dx}(ax^n) = anx^{n-1}$ — bring the power down as a multiplier, then reduce the power by one.`,
          `Here $a = ${k}$ and $n = ${n}$.`,
          `Bring the power down: the coefficient becomes $${k} \\times ${n} = ${k * n}$.`,
          `Reduce the power by one: $x^{${n}}$ becomes $${n - 1 === 1 ? "x" : `x^{${n - 1}}`}$.`,
          `$\\frac{dy}{dx} = ${k * n}${n - 1 === 1 ? "x" : `x^{${n - 1}}`}$.`,
        ],
        hint: "Bring the power down as a multiplier, then reduce the power by one.",
      });
    },
  },
];

/**
 * Where the learner should start, given how the placement problems went.
 *
 * Skipping and failing are different signals, and conflating them was a real
 * bug: an earlier version required an unbroken run from problem 1, so someone
 * who skipped the trivial arithmetic and solved the four hardest problems was
 * filed at multiplication tables.
 *
 * - **Unattempted** is no evidence. Skipping the times tables to get to the
 *   interesting problems is a judgement about your own level, not a failure.
 * - **Attempted and never solved** is evidence of a real gap, and caps the
 *   entry point at that rung however well the harder problems went — the gap
 *   is the thing worth fixing first.
 * - Otherwise you start just above the hardest rung you actually solved.
 */
export function placementEntryRung(
  solvedIndices: readonly number[],
  attemptedIndices?: readonly number[],
): number {
  const solved = new Set(solvedIndices);
  // Callers predating this signature treated every problem as attempted.
  const attempted = new Set(attemptedIndices ?? solvedIndices);

  // The lowest rung that was tried and never got there caps everything above it.
  for (let i = 0; i < PLACEMENT_SLOTS.length; i++) {
    if (attempted.has(i) && !solved.has(i)) {
      return Math.max(0, rungIndex(PLACEMENT_SLOTS[i].rung));
    }
  }

  if (solved.size === 0) return 0;

  const highestSolved = Math.max(...solved);
  return Math.max(0, rungIndex(PLACEMENT_SLOTS[highestSolved].rung) + 1);
}

export function placementProblems(rngFor: (index: number) => Rng, day = 1): Problem[] {
  return PLACEMENT_SLOTS.map((slot, index) => slot.generate(rngFor(index), day, index));
}
