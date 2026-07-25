"use client";

/**
 * End-of-day summary. For day 1 this is where placement is reported and
 * recorded: the learner finds out which rung they start on and why.
 */

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { dayAccuracy } from "@/lib/progress";
import { LADDER } from "@/lib/ladder";
import { PLACEMENT_SLOTS, placementEntryRung } from "@/lib/generators/placement";
import { PLACEMENT_DAY } from "@/lib/day";

export const PLACEMENT_META_KEY = "placementRung";

export function DaySummary({ day }: { day: number }) {
  const record = useLiveQuery(() => db.days.get(day), [day]);
  const attempts = useLiveQuery(() => db.attempts.where("day").equals(day).toArray(), [day]);

  const solvedIndices = record?.solved ?? [];
  const isPlacement = day === PLACEMENT_DAY;
  // Skipped and failed are different signals — see `placementEntryRung`.
  const attemptedIndices = [...new Set((attempts ?? []).map((a) => a.index))];
  const entryRung = isPlacement ? placementEntryRung(solvedIndices, attemptedIndices) : null;

  if (!record || !attempts) {
    return <div className="mt-8 h-40 animate-pulse rounded-lg border border-border bg-surface-sunken" />;
  }

  const accuracy = dayAccuracy(record);
  const minutes = Math.round(record.msElapsed / 60000);
  const firstTry = solvedIndices.filter(
    (i) => attempts.filter((a) => a.index === i).length === 1,
  ).length;

  return (
    <>
      <h1 className="mt-4 font-serif text-3xl">
        {isPlacement ? "Placement complete" : `Day ${day} complete`}
      </h1>

      {isPlacement && entryRung !== null ? (
        <div className="mt-6 rounded-lg border border-accent/30 bg-accent-soft p-5">
          <p className="text-xs uppercase tracking-widest text-faint">You start at</p>
          <p className="mt-1 font-serif text-2xl">
            {LADDER[entryRung]?.label ?? "The top of the ladder"}
          </p>
          <p className="mt-2 text-sm text-muted">
            {LADDER[entryRung]
              ? `Rung ${entryRung + 1} of ${LADDER.length} — the ${LADDER[entryRung].phase} phase. Days 2 to 100 run from here to the advanced end, so you finish on advanced material either way.`
              : "You cleared the whole placement range."}
          </p>
        </div>
      ) : null}

      <dl className="mt-6 grid grid-cols-3 gap-4">
        <Stat label="Solved" value={`${solvedIndices.length}/${PLACEMENT_SLOTS.length}`} />
        <Stat label="First try" value={String(firstTry)} />
        <Stat label="Accuracy" value={`${Math.round(accuracy * 100)}%`} />
      </dl>
      <p className="mt-2 text-xs text-muted">
        Time on problems: {minutes < 1 ? "under a minute" : `${minutes} min`}
      </p>

      <h2 className="mt-10 text-xs font-medium uppercase tracking-widest text-faint">
        Problem by problem
      </h2>
      <ul className="mt-3 divide-y divide-border border-y border-border">
        {PLACEMENT_SLOTS.map((slot, i) => {
          const tries = attempts.filter((a) => a.index === i).length;
          const wasSolved = solvedIndices.includes(i);
          return (
            <li key={slot.rung} className="flex items-center justify-between gap-4 py-2.5">
              <span className="font-serif">
                {i + 1}. {LADDER.find((r) => r.id === slot.rung)?.label ?? slot.rung}
              </span>
              <span
                className={`shrink-0 font-mono text-xs ${wasSolved ? "text-success" : "text-error"}`}
              >
                {wasSolved ? (tries === 1 ? "first try" : `${tries} tries`) : "unsolved"}
              </span>
            </li>
          );
        })}
      </ul>

      <Link
        href="/"
        className="mt-10 inline-block rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-contrast"
      >
        Back to the dashboard
      </Link>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <dt className="text-xs uppercase tracking-widest text-faint">{label}</dt>
      <dd className="mt-1 font-serif text-2xl">{value}</dd>
    </div>
  );
}
