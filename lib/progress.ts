/**
 * Derived progress: unlock rules, streaks, accuracy, topic mastery.
 *
 * Everything here is a pure function of the stored `days` / `attempts` rows.
 * Nothing in this file writes — that keeps the "never store derived state"
 * rule from `lib/db.ts` enforceable by inspection.
 */

import type { Attempt, DayRecord } from "./db";
import { PROBLEMS_PER_DAY, TOTAL_DAYS, type Subject } from "./types";

export type DayStatus = "locked" | "available" | "in-progress" | "complete";

/**
 * Day 1 is always open; every later day needs its predecessor *completed*.
 *
 * Gating is on completion, not the calendar: a long session may cover two days,
 * and a missed day never locks the user out. The heatmap still records real
 * dates, so the calendar story is preserved without being a gate.
 */
export function dayStatus(day: number, days: Map<number, DayRecord>): DayStatus {
  const record = days.get(day);
  if (record?.completedAt) return "complete";

  const unlocked = day === 1 || Boolean(days.get(day - 1)?.completedAt);
  if (!unlocked) return "locked";
  return record ? "in-progress" : "available";
}

/** The day the user should land on: the first one not yet complete. */
export function currentDay(days: Map<number, DayRecord>): number {
  for (let day = 1; day <= TOTAL_DAYS; day++) {
    if (!days.get(day)?.completedAt) return day;
  }
  return TOTAL_DAYS;
}

export function isDayComplete(record: DayRecord | undefined): boolean {
  return (record?.solved.length ?? 0) >= PROBLEMS_PER_DAY;
}

/**
 * Accuracy for a day: solved problems over total submissions.
 *
 * Ten problems solved in ten submissions is 100%; needing fifteen submissions
 * gives 67%. This measures first-try success, which is the signal worth having
 * — a completion-only metric would read 100% for every finished day.
 */
export function dayAccuracy(record: DayRecord): number {
  if (record.totalAttempts === 0) return 0;
  return record.solved.length / record.totalAttempts;
}

/** Local-midnight timestamp, so streaks follow the user's calendar, not UTC. */
export function startOfLocalDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

const DAY_MS = 86_400_000;

/**
 * Consecutive calendar days ending today (or yesterday) with a completed day.
 *
 * Yesterday counts as still-alive so the streak doesn't appear broken during
 * the hours before that day's session — it only dies after a full day is
 * skipped.
 */
export function currentStreak(records: DayRecord[], now: number = Date.now()): number {
  const completedDates = new Set(
    records
      .filter((r) => r.completedAt !== null)
      .map((r) => startOfLocalDay(r.completedAt as number)),
  );
  if (completedDates.size === 0) return 0;

  const today = startOfLocalDay(now);
  let cursor = completedDates.has(today) ? today : today - DAY_MS;
  if (!completedDates.has(cursor)) return 0;

  let streak = 0;
  while (completedDates.has(cursor)) {
    streak++;
    cursor -= DAY_MS;
  }
  return streak;
}

export function longestStreak(records: DayRecord[]): number {
  const dates = [
    ...new Set(
      records
        .filter((r) => r.completedAt !== null)
        .map((r) => startOfLocalDay(r.completedAt as number)),
    ),
  ].sort((a, b) => a - b);

  let best = 0;
  let run = 0;
  let previous: number | null = null;
  for (const date of dates) {
    run = previous !== null && date - previous === DAY_MS ? run + 1 : 1;
    previous = date;
    if (run > best) best = run;
  }
  return best;
}

export type TopicMastery = {
  topic: string;
  attempts: number;
  correct: number;
  accuracy: number;
  /** Median ms to a correct answer; null when the topic has none yet. */
  medianMs: number | null;
};

/**
 * Per-topic accuracy, worst first — the "what am I actually bad at" table.
 *
 * Timing uses the median rather than the mean because a single interrupted
 * problem (walked away mid-session) would otherwise dominate the average.
 */
export function topicMastery(attempts: Attempt[]): TopicMastery[] {
  const byTopic = new Map<string, { attempts: number; correct: number; times: number[] }>();

  for (const attempt of attempts) {
    let entry = byTopic.get(attempt.topic);
    if (!entry) {
      entry = { attempts: 0, correct: 0, times: [] };
      byTopic.set(attempt.topic, entry);
    }
    entry.attempts++;
    if (attempt.correct) {
      entry.correct++;
      entry.times.push(attempt.msElapsed);
    }
  }

  return [...byTopic.entries()]
    .map(([topic, e]) => ({
      topic,
      attempts: e.attempts,
      correct: e.correct,
      accuracy: e.attempts === 0 ? 0 : e.correct / e.attempts,
      medianMs: median(e.times),
    }))
    .sort((a, b) => a.accuracy - b.accuracy);
}

/** How confident we are that a topic is genuinely known. */
export type StrengthBand = "unseen" | "shaky" | "weak" | "developing" | "solid" | "strong";

export type TopicStrength = {
  topic: string;
  label: string;
  subject: Subject;
  phase: string;
  attempts: number;
  correct: number;
  accuracy: number;
  medianMs: number | null;
  /** How many of the attempts came from free practice rather than a day. */
  practiceAttempts: number;
  /** Epoch ms of the most recent attempt, or null if never seen. */
  lastSeen: number | null;
  band: StrengthBand;
};

const BAND_ORDER: Record<StrengthBand, number> = {
  shaky: 0,
  weak: 1,
  developing: 2,
  solid: 3,
  strong: 4,
  unseen: 5,
};

/**
 * Bands a topic from its record.
 *
 * Volume matters as much as ratio: two correct answers is not evidence of
 * mastery, so anything with fewer than four attempts is capped at "shaky"
 * however clean the record looks. Overstating strength is the failure mode that
 * would make this page useless — it exists to point at real weak spots.
 */
function bandFor(attempts: number, accuracy: number): StrengthBand {
  if (attempts === 0) return "unseen";
  if (attempts < 4) return "shaky";
  // Inclusive at a half: getting one in two wrong is a weak spot, and this page
  // exists to surface those, so the boundary errs towards flagging.
  if (accuracy <= 0.5) return "weak";
  if (accuracy < 0.75) return "developing";
  if (accuracy < 0.9) return "solid";
  return "strong";
}

/**
 * Per-topic strength, weakest first — the "what am I actually bad at" view.
 *
 * `known` seeds the list with every topic the learner could meet, so topics
 * never attempted appear as `unseen` rather than silently missing. A gap you
 * cannot see is one you cannot practise.
 */
export function topicStrengths(
  attempts: Attempt[],
  known: readonly { id: string; label: string; subject: Subject; phase: string }[],
): TopicStrength[] {
  const stats = new Map<
    string,
    { attempts: number; correct: number; times: number[]; practice: number; lastSeen: number }
  >();

  for (const attempt of attempts) {
    let entry = stats.get(attempt.topic);
    if (!entry) {
      entry = { attempts: 0, correct: 0, times: [], practice: 0, lastSeen: 0 };
      stats.set(attempt.topic, entry);
    }
    entry.attempts++;
    if (attempt.correct) {
      entry.correct++;
      entry.times.push(attempt.msElapsed);
    }
    if (attempt.mode === "practice") entry.practice++;
    if (attempt.at > entry.lastSeen) entry.lastSeen = attempt.at;
  }

  const rows = known.map((rung) => {
    const entry = stats.get(rung.id);
    const total = entry?.attempts ?? 0;
    const correct = entry?.correct ?? 0;
    const accuracy = total === 0 ? 0 : correct / total;
    return {
      topic: rung.id,
      label: rung.label,
      subject: rung.subject,
      phase: rung.phase,
      attempts: total,
      correct,
      accuracy,
      medianMs: median(entry?.times ?? []),
      practiceAttempts: entry?.practice ?? 0,
      lastSeen: entry?.lastSeen || null,
      band: bandFor(total, accuracy),
    };
  });

  // Weakest first, and within a band the most-practised first so the ranking is
  // stable rather than alphabetical noise.
  return rows.sort(
    (a, b) =>
      BAND_ORDER[a.band] - BAND_ORDER[b.band] ||
      a.accuracy - b.accuracy ||
      b.attempts - a.attempts,
  );
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

export type Totals = {
  problemsSolved: number;
  totalAttempts: number;
  accuracy: number;
  daysComplete: number;
  msElapsed: number;
};

export function totals(records: DayRecord[]): Totals {
  const problemsSolved = records.reduce((n, r) => n + r.solved.length, 0);
  const totalAttempts = records.reduce((n, r) => n + r.totalAttempts, 0);
  return {
    problemsSolved,
    totalAttempts,
    accuracy: totalAttempts === 0 ? 0 : problemsSolved / totalAttempts,
    daysComplete: records.filter((r) => r.completedAt !== null).length,
    msElapsed: records.reduce((n, r) => n + r.msElapsed, 0),
  };
}
