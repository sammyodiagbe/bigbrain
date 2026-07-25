"use client";

/**
 * Per-topic strength, weakest first, with a route straight into practice.
 *
 * The point is to close a loop: the app already records every attempt, but that
 * data was only ever shown as a day summary. Seeing which topics are weak is
 * only half of it — each row is a link to drill that exact topic.
 */

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { topicStrengths, type StrengthBand, type TopicStrength } from "@/lib/progress";
import { LADDER } from "@/lib/ladder";
import { hasGenerator } from "@/lib/generators";
import { SUBJECTS, SUBJECT_LABELS, type Subject } from "@/lib/types";

const BAND_LABEL: Record<StrengthBand, string> = {
  strong: "Strong",
  solid: "Solid",
  developing: "Developing",
  weak: "Weak",
  shaky: "Too few attempts",
  unseen: "Not yet seen",
};

const BAND_STYLE: Record<StrengthBand, string> = {
  strong: "bg-success",
  solid: "bg-heat-3",
  developing: "bg-heat-2",
  weak: "bg-error",
  shaky: "bg-heat-1",
  unseen: "bg-heat-0",
};

export function Strengths() {
  const attempts = useLiveQuery(() => db.attempts.toArray(), []);
  const [subject, setSubject] = useState<Subject | "all">("all");
  const [hideUnseen, setHideUnseen] = useState(true);

  // Only topics that can actually be generated are offered — listing a topic
  // whose practice button leads nowhere would be worse than omitting it.
  const practisable = useMemo(() => LADDER.filter((r) => hasGenerator(r.id)), []);

  const rows = useMemo(
    () => (attempts ? topicStrengths(attempts, practisable) : null),
    [attempts, practisable],
  );

  if (!rows) {
    return <div className="h-64 animate-pulse rounded-lg border border-border bg-surface-sunken" />;
  }

  const filtered = rows.filter(
    (r) => (subject === "all" || r.subject === subject) && (!hideUnseen || r.band !== "unseen"),
  );

  const seen = rows.filter((r) => r.band !== "unseen");
  const weakest = seen.filter((r) => r.band === "weak" || r.band === "developing");

  return (
    <>
      {seen.length === 0 ? (
        <p className="rounded-lg border border-border bg-surface p-5 text-sm text-muted">
          Nothing to show yet — answer a few problems and your strengths will build up here.
        </p>
      ) : (
        <p className="text-sm text-muted">
          {weakest.length === 0
            ? `${seen.length} topics attempted, none currently weak.`
            : `${weakest.length} of ${seen.length} attempted topics need work. They are listed first.`}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Chip active={subject === "all"} onClick={() => setSubject("all")}>
          All
        </Chip>
        {SUBJECTS.map((s) => (
          <Chip key={s} active={subject === s} onClick={() => setSubject(s)}>
            {SUBJECT_LABELS[s]}
          </Chip>
        ))}
        <label className="ml-auto flex cursor-pointer items-center gap-2 text-xs text-muted">
          <input
            type="checkbox"
            checked={hideUnseen}
            onChange={(e) => setHideUnseen(e.target.checked)}
            className="accent-[var(--accent)]"
          />
          Hide topics not yet seen
        </label>
      </div>

      <ul className="mt-4 space-y-2">
        {filtered.map((row) => (
          <TopicRow key={row.topic} row={row} />
        ))}
      </ul>

      {filtered.length === 0 ? (
        <p className="mt-6 text-sm text-muted">No topics match that filter.</p>
      ) : null}
    </>
  );
}

function TopicRow({ row }: { row: TopicStrength }) {
  const percent = Math.round(row.accuracy * 100);

  return (
    <li className="rounded-lg border border-border bg-surface p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <span className="font-serif text-base">{row.label}</span>
          <span className="ml-2 text-xs uppercase tracking-widest text-faint">{row.phase}</span>
        </div>
        <Link
          href={`/practice/${row.topic}`}
          className="shrink-0 rounded-md border border-border-strong px-3 py-1 text-sm transition-colors hover:bg-surface-sunken"
        >
          Practise
        </Link>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <div
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-heat-0"
          role="img"
          aria-label={`${BAND_LABEL[row.band]}${row.attempts > 0 ? `, ${percent}% accuracy` : ""}`}
        >
          {row.attempts > 0 ? (
            <div
              className={`h-full rounded-full ${BAND_STYLE[row.band]}`}
              style={{ width: `${Math.max(4, percent)}%` }}
            />
          ) : null}
        </div>
        <span className="w-32 shrink-0 text-right text-xs text-muted">
          {row.attempts === 0
            ? BAND_LABEL.unseen
            : `${BAND_LABEL[row.band]} · ${percent}%`}
        </span>
      </div>

      {row.attempts > 0 ? (
        <p className="mt-2 text-xs text-faint">
          {row.correct} of {row.attempts} correct
          {row.medianMs !== null ? ` · typically ${formatDuration(row.medianMs)}` : ""}
          {row.practiceAttempts > 0 ? ` · ${row.practiceAttempts} from practice` : ""}
        </p>
      ) : null}
    </li>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1 text-xs transition-colors ${
        active
          ? "border-accent bg-accent-soft text-foreground"
          : "border-border text-muted hover:bg-surface-sunken"
      }`}
    >
      {children}
    </button>
  );
}

function formatDuration(ms: number): string {
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}
