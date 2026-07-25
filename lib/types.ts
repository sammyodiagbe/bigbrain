/**
 * Core domain types shared by the generators, the answer checker, and the UI.
 */

import type { Rng } from "./rng";

export type Subject = "math" | "physics" | "ee";

export const SUBJECTS: readonly Subject[] = ["math", "physics", "ee"] as const;

export const SUBJECT_LABELS: Record<Subject, string> = {
  math: "Mathematics",
  physics: "Physics",
  ee: "Electrical Engineering",
};

/**
 * What counts as a correct answer.
 *
 * The three kinds exist because "correct" genuinely differs by problem type:
 * a velocity needs unit-aware comparison, a derivative needs to accept any
 * algebraically equivalent form, and a simplified fraction needs exact form.
 */
export type Answer =
  /**
   * A numeric value. `tolerance` is *relative* (0.001 = 0.1%) unless the
   * expected value is 0, where it is used as an absolute bound instead.
   *
   * When `unit` is set, a supplied unit is checked dimensionally and by scale,
   * so `300 cm/s` passes for `3 m/s` while `3 kg` and `300 m/s` do not. A bare
   * number is read as already being in `unit` — the prompts state the expected
   * unit, so demanding it be retyped is pedantry rather than rigour. Set
   * `requireUnit` for problems where naming the unit is the actual skill.
   */
  | {
      kind: "number";
      value: number;
      tolerance?: number;
      unit?: string;
      requireUnit?: boolean;
    }
  /**
   * An algebraic expression, compared by evaluating both sides at several
   * random points in `vars`. This accepts `2(x+1)`, `2x+2` and `2*x + 2`
   * without needing a full CAS.
   */
  | { kind: "expression"; value: string; vars: string[] }
  /**
   * A literal string, compared after normalization. For answers where the
   * *form* is the point (a simplified fraction, a factored polynomial).
   */
  | { kind: "exact"; value: string };

/** Declarative figure spec, rendered by `components/figures`. */
export type FigureSpec = {
  kind: string;
  [key: string]: unknown;
};

export type Problem = {
  /** Stable within a day: `${day}-${index}`. */
  id: string;
  day: number;
  index: number;
  /** Dotted topic id, e.g. `algebra.quadratics`. Keys the mastery table. */
  topic: string;
  subject: Subject;
  /** Problem statement. Markdown-ish text with `$...$` inline LaTeX. */
  prompt: string;
  figure?: FigureSpec;
  answer: Answer;
  /** Worked steps, revealed once solved or after the attempt limit. */
  solution: string[];
  hint?: string;
};

/**
 * A generator is pure: same `rng` in, same problem out. `day` and `index` are
 * passed so the generator can stamp the problem id, not so it can vary the
 * content by day — all variation must come from `rng`, or reproducibility
 * breaks.
 */
export type Generator = (rng: Rng, day: number, index: number) => Problem;

/** Registry entry: everything the curriculum needs to know about a topic. */
export type Topic = {
  id: string;
  subject: Subject;
  /** Human-readable, shown in the mastery table and day summary. */
  label: string;
  generate: Generator;
};

/** Number of problems in every day. */
export const PROBLEMS_PER_DAY = 10;

/** Length of the programme. */
export const TOTAL_DAYS = 100;

/**
 * Attempts allowed before the worked solution is revealed. The problem can
 * still be answered afterwards; this only controls when help appears.
 */
export const ATTEMPTS_BEFORE_SOLUTION = 3;
