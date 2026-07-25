/**
 * Local persistence (IndexedDB via Dexie).
 *
 * Design rule: store only *events and facts*, never derived state. Streaks,
 * unlock status and topic mastery are all computed from `attempts` and `days`
 * at read time (see `lib/progress.ts`). Derived state that is also stored is
 * how progress trackers drift out of sync with themselves.
 */

import Dexie, { type EntityTable } from "dexie";
import type { Subject } from "./types";

/** One answer submission. Wrong answers are kept — they are the feedback data. */
export type Attempt = {
  id?: number;
  problemId: string;
  /** The day this belongs to, or `PRACTICE_DAY` for free practice. */
  day: number;
  index: number;
  topic: string;
  subject: Subject;
  correct: boolean;
  /** Exactly what was typed, so error patterns can be mined later. */
  userAnswer: string;
  /** 1 for the first try at this problem, 2 for the second, ... */
  attemptNo: number;
  /** Time from problem shown to submit, in ms. */
  msElapsed: number;
  /** Epoch ms. */
  at: number;
  /**
   * Where the attempt came from. Absent on rows written before practice mode
   * existed, which were all day attempts — so `undefined` reads as `"day"`.
   */
  mode?: "day" | "practice";
};

/**
 * Practice attempts are parked on a day number no real day can occupy, so a
 * stray practice row can never be mistaken for progress through the programme.
 */
export const PRACTICE_DAY = 0;

/** One day's session. A row appears as soon as the day is started. */
export type DayRecord = {
  day: number;
  startedAt: number;
  /** Set only when all problems are solved. `null` means in progress. */
  completedAt: number | null;
  /** Problem indices solved correctly so far. */
  solved: number[];
  /** Total submissions across the day, including wrong ones. */
  totalAttempts: number;
  /** Summed time on problems, in ms. */
  msElapsed: number;
};

/** Free-form key/value for settings and schema bookkeeping. */
export type MetaRow = {
  key: string;
  value: unknown;
};

type BigBrainDb = Dexie & {
  attempts: EntityTable<Attempt, "id">;
  days: EntityTable<DayRecord, "day">;
  meta: EntityTable<MetaRow, "key">;
};

/**
 * The connection is cached on `globalThis` so hot reloading reuses it.
 *
 * Without this, every edit to a module in this graph constructs a second Dexie
 * instance pointing at the same database. The new one can block on the old
 * one's open connection, and writes issued through a stale instance can be lost
 * — which is exactly how a placement session lost its first six answers while
 * the dev server was being restarted underneath it.
 */
const globalForDb = globalThis as typeof globalThis & { __bigbrainDb?: BigBrainDb };

function createDb(): BigBrainDb {
  const instance = new Dexie("bigbrain") as BigBrainDb;
  // Only indexed fields are listed; Dexie stores the whole object regardless.
  instance.version(1).stores({
    attempts: "++id, problemId, day, topic, subject, correct, at",
    days: "day, completedAt",
    meta: "key",
  });
  return instance;
}

const db = globalForDb.__bigbrainDb ?? createDb();

if (process.env.NODE_ENV !== "production") {
  globalForDb.__bigbrainDb = db;
}

export { db };

/** Start a day if it has not been started; returns the current record. */
export async function ensureDayStarted(day: number): Promise<DayRecord> {
  const existing = await db.days.get(day);
  if (existing) return existing;

  const record: DayRecord = {
    day,
    startedAt: Date.now(),
    completedAt: null,
    solved: [],
    totalAttempts: 0,
    msElapsed: 0,
  };
  await db.days.add(record);
  return record;
}

/**
 * Record one submission and roll the day's aggregates forward.
 *
 * Runs in a transaction because the attempt row and the day row must agree —
 * a crash between the two would leave a solved problem that the day doesn't
 * count, and the day could never be completed.
 */
export async function recordAttempt(attempt: Omit<Attempt, "id">): Promise<DayRecord> {
  return db.transaction("rw", db.attempts, db.days, async () => {
    await db.attempts.add(attempt);

    const day = (await db.days.get(attempt.day)) ?? (await ensureDayStarted(attempt.day));

    const solved = attempt.correct && !day.solved.includes(attempt.index)
      ? [...day.solved, attempt.index].sort((a, b) => a - b)
      : day.solved;

    const updated: DayRecord = {
      ...day,
      solved,
      totalAttempts: day.totalAttempts + 1,
      msElapsed: day.msElapsed + attempt.msElapsed,
    };

    await db.days.put(updated);
    return updated;
  });
}

/**
 * Record a free-practice attempt.
 *
 * Deliberately does not touch the `days` table: practising a weak topic should
 * sharpen the mastery figures without advancing — or appearing to advance — the
 * hundred-day programme.
 */
export async function recordPracticeAttempt(
  attempt: Omit<Attempt, "id" | "day" | "mode">,
): Promise<void> {
  await db.attempts.add({ ...attempt, day: PRACTICE_DAY, mode: "practice" });
}

/**
 * Mark a day complete. Separate from `recordAttempt` so completion is an
 * explicit act (the user clicks through the summary) rather than a side effect
 * of the tenth correct answer.
 */
export async function completeDay(day: number, requiredSolved: number): Promise<void> {
  const record = await db.days.get(day);
  if (!record || record.completedAt !== null) return;

  // The invariant lives here rather than only in the UI. A day was once marked
  // complete with 4 of 10 solved — whatever the route (a stale module during
  // hot reload, a hand-typed URL), the write is the last line of defence and
  // the only place that can actually guarantee it.
  if (record.solved.length < requiredSolved) {
    throw new Error(
      `Refusing to complete day ${day}: ${record.solved.length} of ${requiredSolved} solved.`,
    );
  }

  await db.days.put({ ...record, completedAt: Date.now() });
}

/** Everything needed to restore progress on another machine. */
export type Backup = {
  format: "bigbrain-backup";
  version: 1;
  exportedAt: number;
  attempts: Attempt[];
  days: DayRecord[];
  meta: MetaRow[];
};

export async function exportBackup(): Promise<Backup> {
  const [attempts, days, meta] = await Promise.all([
    db.attempts.toArray(),
    db.days.toArray(),
    db.meta.toArray(),
  ]);
  return {
    format: "bigbrain-backup",
    version: 1,
    exportedAt: Date.now(),
    attempts,
    days,
    meta,
  };
}

/**
 * Replace all local progress with the contents of a backup.
 *
 * This is destructive by design — merging two divergent histories would produce
 * a progress record that never actually happened. Callers must confirm first.
 */
export async function importBackup(backup: unknown): Promise<void> {
  if (
    typeof backup !== "object" ||
    backup === null ||
    (backup as Backup).format !== "bigbrain-backup"
  ) {
    throw new Error("Not a BigBrain backup file.");
  }

  const data = backup as Backup;
  if (data.version !== 1) {
    throw new Error(`Unsupported backup version: ${data.version}`);
  }
  if (!Array.isArray(data.attempts) || !Array.isArray(data.days)) {
    throw new Error("Backup file is missing its attempts or days.");
  }

  await db.transaction("rw", db.attempts, db.days, db.meta, async () => {
    await Promise.all([db.attempts.clear(), db.days.clear(), db.meta.clear()]);
    // Attempt ids are re-issued so an imported file can't collide with itself.
    await db.attempts.bulkAdd(data.attempts.map(({ id: _id, ...rest }) => rest));
    await db.days.bulkAdd(data.days);
    if (Array.isArray(data.meta)) await db.meta.bulkAdd(data.meta);
  });
}
