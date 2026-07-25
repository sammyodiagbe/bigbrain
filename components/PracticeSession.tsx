"use client";

/**
 * Unlimited practice on one topic.
 *
 * Attempts are recorded so the strength figures actually move, but nothing here
 * touches the `days` table — drilling a weak topic should sharpen the numbers
 * without advancing, or appearing to advance, the hundred-day programme.
 */

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { createRng } from "@/lib/rng";
import { generatorFor, hasGenerator } from "@/lib/generators";
import { db, recordPracticeAttempt } from "@/lib/db";
import { rungById } from "@/lib/ladder";
import { ProblemPane } from "@/components/ProblemPane";
import { SUBJECT_LABELS } from "@/lib/types";

export function PracticeSession({ topic }: { topic: string }) {
  const [round, setRound] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [attemptedCount, setAttemptedCount] = useState(0);

  /*
   * The session seed comes from how much practice this topic has already had,
   * rather than from the clock.
   *
   * Practice must not serve the same problems every visit, but reading
   * `Date.now()` during render is impure and would differ between the server
   * pass and the client pass. The stored attempt count varies for the same
   * reason a timestamp would — it grows as you practise — while being a fact the
   * database already holds. It resolves to `undefined` during SSR, so the first
   * paint is a stable skeleton either way.
   */
  const priorAttempts = useLiveQuery(
    () => db.attempts.where("topic").equals(topic).count(),
    [topic],
  );

  /*
   * Latched to the first value seen, because the live count keeps rising as you
   * answer. Left live, recording an attempt would change the seed and reroll the
   * problem you were partway through — the question would change under you
   * between pressing Check and reading the verdict.
   *
   * Adjusting state during render (rather than in an effect) is React's
   * sanctioned way to derive state from a changing input: the guard makes it
   * run exactly once, and React re-renders immediately without painting the
   * intermediate result.
   */
  const [seed, setSeed] = useState<number | undefined>(undefined);
  if (seed === undefined && priorAttempts !== undefined) {
    setSeed(priorAttempts);
  }

  const rung = rungById(topic);
  const available = hasGenerator(topic);

  const problem = useMemo(() => {
    if (seed === undefined || !available) return null;
    const { generate } = generatorFor(topic);
    // Round number varies the problem; the seed varies the whole session.
    return generate(createRng(`practice:${topic}:${seed}:${round}`), 0, round);
  }, [topic, seed, round, available]);

  if (!rung || !available) {
    return (
      <div className="mx-auto w-full max-w-2xl px-6 py-24 text-center">
        <h1 className="font-serif text-2xl">No practice available</h1>
        <p className="mt-3 text-muted">
          {rung
            ? `${rung.label} does not have a problem generator yet.`
            : "That topic does not exist."}
        </p>
        <Link href="/strengths" className="mt-6 inline-block text-accent underline underline-offset-4">
          Back to strengths
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-6 py-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-widest text-faint">
            {SUBJECT_LABELS[rung.subject]} · Practice
          </p>
          <h1 className="mt-1 font-serif text-2xl">{rung.label}</h1>
        </div>
        <p className="text-sm text-muted">
          {attemptedCount === 0
            ? "Not counted towards your hundred days"
            : `${solvedCount} of ${attemptedCount} solved this session`}
        </p>
      </div>

      <div className="mt-8">
        {problem ? (
          <ProblemPane
            key={round}
            problem={problem}
            alreadySolved={false}
            onSolved={() => setSolvedCount((n) => n + 1)}
            onRecord={async (attempt) => {
              await recordPracticeAttempt({ ...attempt, index: round });
              // Counted once per problem, on its first submission.
              if (attempt.attemptNo === 1) setAttemptedCount((n) => n + 1);
            }}
          />
        ) : (
          <div className="h-48 animate-pulse rounded-lg border border-border bg-surface-sunken" />
        )}
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-border pt-5">
        <Link href="/strengths" className="text-sm text-muted underline underline-offset-4">
          Back to strengths
        </Link>
        <button
          onClick={() => setRound((n) => n + 1)}
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-contrast"
        >
          Another problem
        </button>
      </div>
    </div>
  );
}
