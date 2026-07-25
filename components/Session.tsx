"use client";

/**
 * The screen that gets used a hundred times.
 *
 * Deliberately austere: one problem, centred, with a status rail and a single
 * input. No timer is shown — elapsed time is recorded silently, because a
 * visible countdown creates the wrong kind of pressure for learning.
 *
 * Per-problem state (input, verdict, attempt count) lives in `ProblemPane`,
 * which is keyed by problem index. Moving to another problem remounts it, so
 * that state resets naturally instead of being cleared in an effect.
 */

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { completeDay, db, ensureDayStarted, recordAttempt } from "@/lib/db";
import { type Problem } from "@/lib/types";
import { ProblemPane } from "@/components/ProblemPane";

export function Session({
  day,
  problems,
  isPlacement = false,
}: {
  day: number;
  problems: Problem[];
  /** Placement may be finished early — it measures a ceiling, not completeness. */
  isPlacement?: boolean;
}) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [finishing, setFinishing] = useState(false);

  // Progress is read back from the database rather than kept only in component
  // state. Holding it in memory meant a reload silently forgot everything
  // already solved: the rail reset to empty, solved problems became answerable
  // again, and a day finished across two sittings could never reach ten.
  const record = useLiveQuery(() => db.days.get(day), [day]);
  const attempts = useLiveQuery(() => db.attempts.where("day").equals(day).toArray(), [day]);

  const solved = useMemo(() => new Set(record?.solved ?? []), [record]);
  const missed = useMemo(
    () => new Set((attempts ?? []).filter((a) => !a.correct).map((a) => a.index)),
    [attempts],
  );

  const problem = problems[index];
  const loaded = record !== undefined && attempts !== undefined;

  // A normal day is finished when every problem is solved. Placement is
  // different: it measures where you top out, so skipping the problems beneath
  // your level is a legitimate way to take it. Requiring all ten there was the
  // bug that filed someone who solved the four hardest problems at rung zero.
  const allSolved = solved.size === problems.length;
  const canFinish = isPlacement ? (attempts?.length ?? 0) > 0 : allSolved;

  useEffect(() => {
    void ensureDayStarted(day);
  }, [day]);

  const nextUnsolved = useMemo(() => {
    for (let i = index + 1; i < problems.length; i++) if (!solved.has(i)) return i;
    for (let i = 0; i < index; i++) if (!solved.has(i)) return i;
    return null;
  }, [index, solved, problems.length]);

  async function finish() {
    setFinishing(true);
    try {
      await completeDay(day, isPlacement ? 0 : problems.length);
      router.push(`/day/${day}/complete`);
    } catch (error) {
      // The guard in completeDay refused. Surfacing it beats a dead button.
      setFinishing(false);
      console.error(error);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-6 py-10">
      <Rail
        count={problems.length}
        current={index}
        solved={solved}
        missed={missed}
        onSelect={setIndex}
      />

      <p className="mt-8 text-xs uppercase tracking-widest text-faint">
        Problem {index + 1} of {problems.length}
      </p>

      <ProblemPane
        key={index}
        problem={problem}
        alreadySolved={solved.has(index)}
        onRecord={(attempt) => recordAttempt({ ...attempt, day, index })}
      />

      <div className="mt-8 flex items-center justify-between border-t border-border pt-5">
        <span className="text-sm text-muted">
          {loaded ? `${solved.size} of ${problems.length} solved` : "Loading progress…"}
        </span>

        <div className="flex gap-2">
          {!allSolved ? (
            <button
              onClick={() => nextUnsolved !== null && setIndex(nextUnsolved)}
              disabled={nextUnsolved === null}
              className="rounded-md border border-border-strong px-4 py-2 text-sm disabled:opacity-40"
            >
              {solved.has(index) ? "Next problem" : "Skip for now"}
            </button>
          ) : null}

          {canFinish ? (
            <button
              onClick={finish}
              disabled={finishing}
              className="rounded-md bg-success px-4 py-2 text-sm font-medium text-accent-contrast disabled:opacity-50"
            >
              {finishing
                ? "Saving…"
                : isPlacement && !allSolved
                  ? "Finish placement"
                  : `Finish day ${day}`}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function Rail({
  count,
  current,
  solved,
  missed,
  onSelect,
}: {
  count: number;
  current: number;
  solved: Set<number>;
  missed: Set<number>;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="flex gap-1.5">
      {Array.from({ length: count }, (_, i) => {
        // A problem solved after a wrong attempt is shown distinctly from a
        // clean solve — it is exactly what the learner should revisit later.
        const state = solved.has(i)
          ? missed.has(i)
            ? "bg-heat-2"
            : "bg-success"
          : missed.has(i)
            ? "bg-error/50"
            : "bg-heat-0";
        return (
          <button
            key={i}
            onClick={() => onSelect(i)}
            aria-label={`Go to problem ${i + 1}`}
            aria-current={i === current}
            className={`h-1.5 flex-1 rounded-full transition-all ${state} ${
              i === current ? "ring-2 ring-accent ring-offset-2 ring-offset-background" : ""
            }`}
          />
        );
      })}
    </div>
  );
}
