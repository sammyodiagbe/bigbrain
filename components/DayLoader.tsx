"use client";

/**
 * Builds a day's problems in the browser.
 *
 * Generation has to happen client-side because it depends on the placement
 * result, which lives in IndexedDB and is therefore invisible to the server.
 * The generators are pure and deterministic, so this produces exactly what a
 * server render would have — the seed, not the location, decides the problems.
 */

import { useMemo } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { generateDay, PLACEMENT_DAY } from "@/lib/day";
import { placementEntryRung } from "@/lib/generators/placement";
import { Session } from "@/components/Session";

export function DayLoader({ day }: { day: number }) {
  // Placement is *derived* from the day 1 record, not stored. Storing it meant
  // a correction to the scoring rule left every existing learner pinned to a
  // number computed by the old, wrong rule — the same "never store derived
  // state" principle the rest of the schema follows.
  const placementDay = useLiveQuery(() => db.days.get(PLACEMENT_DAY), []);
  const placementAttempts = useLiveQuery(
    () => db.attempts.where("day").equals(PLACEMENT_DAY).toArray(),
    [],
  );

  const loading = placementDay === undefined || placementAttempts === undefined;

  const entryRung = useMemo(() => {
    if (loading || !placementDay) return 0;
    const attempted = [...new Set(placementAttempts.map((a) => a.index))];
    return placementEntryRung(placementDay.solved, attempted);
  }, [loading, placementDay, placementAttempts]);

  const problems = useMemo(
    () => (loading ? null : generateDay(day, entryRung)),
    [day, entryRung, loading],
  );

  if (!problems) {
    return (
      <div className="mx-auto w-full max-w-2xl px-6 py-10">
        <div className="h-48 animate-pulse rounded-lg border border-border bg-surface-sunken" />
      </div>
    );
  }

  return <Session day={day} problems={problems} isPlacement={day === PLACEMENT_DAY} />;
}
