"use client";

/**
 * The dashboard. The 100-day grid *is* the heatmap: colour intensity is that
 * day's accuracy, the next day is outlined, and later days are inert. The whole
 * state of the programme should be readable without scrolling.
 */

import Link from "next/link";
import { useProgress } from "@/components/ProgressProvider";
import { dayAccuracy } from "@/lib/progress";
import { TOTAL_DAYS } from "@/lib/types";
import { isDayAvailable } from "@/lib/day";

export function Dashboard() {
  const { ready, days, currentDay, streak, totals } = useProgress();

  if (!ready) {
    return <div className="h-64 animate-pulse rounded-lg border border-border bg-surface-sunken" />;
  }

  return (
    <>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Day" value={`${currentDay}/${TOTAL_DAYS}`} />
        <Stat label="Streak" value={streak === 1 ? "1 day" : `${streak} days`} />
        <Stat label="Solved" value={String(totals.problemsSolved)} />
        <Stat
          label="Accuracy"
          value={totals.totalAttempts === 0 ? "—" : `${Math.round(totals.accuracy * 100)}%`}
        />
      </dl>

      <div className="mt-8">
        <Link
          href={`/day/${currentDay}`}
          className="flex items-center justify-between rounded-lg border border-accent/30 bg-accent-soft p-5 transition-colors hover:border-accent/60"
        >
          <div>
            <p className="text-xs uppercase tracking-widest text-faint">
              {currentDay === 1 ? "Start here" : "Continue"}
            </p>
            <p className="mt-1 font-serif text-xl">
              {currentDay === 1 ? "Day 1 — Placement test" : `Day ${currentDay}`}
            </p>
            <p className="mt-1 text-sm text-muted">
              {currentDay === 1
                ? "Ten problems from times tables to a derivative. Answer what you can; it sets where you begin."
                : "Ten problems."}
            </p>
          </div>
          <span aria-hidden className="ml-4 shrink-0 text-2xl text-accent">
            →
          </span>
        </Link>
      </div>

      <Link
        href="/strengths"
        className="mt-3 flex items-center justify-between rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-sunken"
      >
        <div>
          <p className="font-serif text-base">Strengths</p>
          <p className="mt-0.5 text-sm text-muted">
            See which topics are weak, and practise them without affecting your progress.
          </p>
        </div>
        <span aria-hidden className="ml-4 shrink-0 text-muted">
          →
        </span>
      </Link>

      <h2 className="mt-10 text-xs font-medium uppercase tracking-widest text-faint">
        100 days
      </h2>
      <div className="mt-3 grid grid-cols-10 gap-1.5">
        {Array.from({ length: TOTAL_DAYS }, (_, i) => {
          const day = i + 1;
          const record = days.get(day);
          const complete = Boolean(record?.completedAt);
          const isCurrent = day === currentDay;

          // Heat level tracks accuracy, so a hard-won day looks different from
          // a clean one at a glance.
          let tone = "bg-heat-0";
          if (complete && record) {
            const accuracy = dayAccuracy(record);
            tone =
              accuracy >= 0.95
                ? "bg-heat-4"
                : accuracy >= 0.8
                  ? "bg-heat-3"
                  : accuracy >= 0.6
                    ? "bg-heat-2"
                    : "bg-heat-1";
          }

          const cell = (
            <div
              className={`aspect-square rounded-[3px] ${tone} ${
                isCurrent ? "ring-2 ring-accent ring-offset-1 ring-offset-background" : ""
              }`}
              title={`Day ${day}${complete ? " — complete" : isCurrent ? " — next up" : ""}`}
            />
          );

          // Only days that exist and are reachable are links; the rest are flat
          // and inert, which is the visual signal that they are locked.
          return isCurrent && isDayAvailable(day) ? (
            <Link key={day} href={`/day/${day}`} aria-label={`Day ${day}`}>
              {cell}
            </Link>
          ) : (
            <div key={day}>{cell}</div>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-muted">
        Each square is a day. Fill colour shows that day&apos;s accuracy; the outlined square is
        where you are now.
      </p>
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
