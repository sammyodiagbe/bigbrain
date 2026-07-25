"use client";

/**
 * One problem, with its input, verdict, and step-by-step working.
 *
 * Shared by the daily session and free practice. The two differ only in where
 * an attempt is written, so that is the single injected dependency — keeping
 * one implementation means a fix to grading or step-reveal reaches both.
 */

import { useEffect, useRef, useState } from "react";
import { checkAnswer, type Verdict } from "@/lib/answer";
import type { Attempt } from "@/lib/db";
import { ATTEMPTS_BEFORE_SOLUTION, type Problem } from "@/lib/types";
import { MathText } from "@/components/Tex";
import { MathInput } from "@/components/MathInput";
import { TopicNote } from "@/components/TopicNote";
import { Figure } from "@/components/figures/RightTriangle";

/** Everything about an attempt except where it belongs. */
export type PaneAttempt = Omit<Attempt, "id" | "day" | "index" | "mode">;

export function ProblemPane({
  problem,
  alreadySolved,
  onRecord,
  onSolved,
}: {
  problem: Problem;
  /** Solved in an earlier sitting; the pane opens locked with no answer shown. */
  alreadySolved: boolean;
  /** Persists the attempt. Must reject if the write fails. */
  onRecord: (attempt: PaneAttempt) => Promise<unknown>;
  /** Optional hook for callers that do not learn of solves via the database. */
  onSolved?: () => void;
}) {
  const [input, setInput] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(alreadySolved);
  const [checking, setChecking] = useState(false);
  const [saveError, setSaveError] = useState(false);

  /**
   * How many solution steps are on screen.
   *
   * Steps are revealed one at a time rather than all at once, so being stuck on
   * the last line of a problem doesn't cost you the whole derivation. The
   * working is available at every point — before answering, after a wrong
   * answer, and after a right one — because reading someone else's method is
   * often where the actual learning happens.
   */
  const [revealed, setRevealed] = useState(0);

  // Stamped on mount rather than during render: reading the clock while
  // rendering is impure. Mount is the moment this problem appeared on screen,
  // which is what we actually want to measure.
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function submit() {
    if (solved || checking) return;

    const result = checkAnswer(input, problem.answer);
    // A blank submission is a slip, not an attempt — don't record it.
    if (result.kind === "blank") {
      setVerdict(result);
      return;
    }

    const attemptNo = attempts + 1;
    setChecking(true);

    // The verdict is shown only *after* the attempt is safely stored. Setting
    // it first meant a failed write left "Correct." on screen for an answer
    // that was never recorded — the rail stayed empty and the work was lost.
    try {
      await onRecord({
        problemId: problem.id,
        topic: problem.topic,
        subject: problem.subject,
        correct: result.correct,
        userAnswer: input,
        attemptNo,
        msElapsed: Date.now() - startedAt.current,
        at: Date.now(),
      });
    } catch (error) {
      console.error("[bigbrain] failed to save attempt", error);
      setChecking(false);
      setSaveError(true);
      // Deliberately no verdict and no solved state: claiming success for an
      // answer that was not saved is worse than asking for it again.
      return;
    }

    setChecking(false);
    setSaveError(false);
    setAttempts(attemptNo);
    setVerdict(result);

    // The parent's solved/missed sets come from the database via a live query,
    // so writing the attempt above is what updates the rail — no callback needed.
    if (result.correct) {
      setSolved(true);
      // Solving it earns the whole method, not just the answer.
      setRevealed(problem.solution.length);
      onSolved?.();
    } else if (attemptNo >= ATTEMPTS_BEFORE_SOLUTION) {
      setRevealed(problem.solution.length);
    }
  }

  return (
    <>
      {problem.figure ? (
        <div className="mt-6">
          <Figure spec={problem.figure as Record<string, unknown>} />
        </div>
      ) : null}

      <div className="mt-4 font-serif text-xl leading-relaxed">
        <MathText>{problem.prompt}</MathText>
      </div>

      <TopicNote topic={problem.topic} />

      <MathInput
        value={input}
        onChange={setInput}
        onSubmit={submit}
        disabled={solved}
        autoFocus
      />

      {saveError ? (
        <p
          className="mt-4 rounded-md border border-error/40 bg-error-soft px-3 py-2 text-sm text-error"
          role="alert"
        >
          Your answer could not be saved, so it has not been graded — nothing was recorded.
          Press Check again.
        </p>
      ) : null}

      {verdict ? (
        <p
          className={`mt-4 rounded-md border px-3 py-2 text-sm ${
            verdict.correct
              ? "border-success/40 bg-success-soft text-success"
              : "border-error/40 bg-error-soft text-error"
          }`}
          role="status"
        >
          {verdict.message}
        </p>
      ) : null}

      {!solved && problem.hint && revealed === 0 ? (
        <p className="mt-4 text-sm text-muted">
          <span className="font-medium text-foreground">Hint. </span>
          <MathText>{problem.hint}</MathText>
        </p>
      ) : null}

      <Solution
        steps={problem.solution}
        revealed={revealed}
        onReveal={() => setRevealed((n) => Math.min(n + 1, problem.solution.length))}
        onRevealAll={() => setRevealed(problem.solution.length)}
        solved={solved}
      />
    </>
  );
}

/**
 * The worked method, revealed a step at a time.
 *
 * Kept visible whether the problem was answered right, wrong, or not at all —
 * the request that prompted this was precisely that seeing the method helps in
 * all three cases, not only on failure.
 */
function Solution({
  steps,
  revealed,
  onReveal,
  onRevealAll,
  solved,
}: {
  steps: string[];
  revealed: number;
  onReveal: () => void;
  onRevealAll: () => void;
  solved: boolean;
}) {
  if (steps.length === 0) return null;
  const remaining = steps.length - revealed;

  return (
    <div className="mt-6">
      {revealed > 0 ? (
        <div className="rounded-lg border border-border bg-surface-sunken p-4">
          <h2 className="text-xs font-medium uppercase tracking-widest text-faint">
            {solved ? "Worked solution" : `Working — step ${revealed} of ${steps.length}`}
          </h2>
          <ol className="mt-3 space-y-3 font-serif text-base leading-relaxed">
            {steps.slice(0, revealed).map((step, i) => (
              <li key={i} className="flex gap-3">
                <span
                  aria-hidden
                  className="mt-0.5 shrink-0 font-mono text-xs text-faint"
                >
                  {i + 1}.
                </span>
                <MathText>{step}</MathText>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {remaining > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onReveal}
            className="rounded-md border border-border-strong px-3 py-1.5 text-sm transition-colors hover:bg-surface-sunken"
          >
            {revealed === 0 ? "Show me a step" : "Show the next step"}
          </button>
          {remaining > 1 ? (
            <button
              type="button"
              onClick={onRevealAll}
              className="text-sm text-muted underline underline-offset-4 hover:text-foreground"
            >
              Show the whole method
            </button>
          ) : null}
          <span className="text-xs text-faint">
            {remaining} step{remaining === 1 ? "" : "s"} hidden
          </span>
        </div>
      ) : null}
    </div>
  );
}
