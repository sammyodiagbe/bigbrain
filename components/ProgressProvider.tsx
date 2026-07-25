"use client";

/**
 * Makes day/unlock/streak state available to the app.
 *
 * Only the `days` table is held here — it is bounded at 100 rows and nearly
 * every screen needs it. The `attempts` table grows into the thousands and is
 * queried on demand by the pages that actually analyse it (stats, day summary),
 * so it is deliberately not in this context.
 *
 * `ready` is false during SSR and the first client render, because IndexedDB
 * cannot be read on the server. Consumers must render a skeleton until it flips
 * — reading progress before it loads is what produces hydration mismatches.
 */

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db, type DayRecord } from "@/lib/db";
import {
  currentDay,
  currentStreak,
  dayStatus,
  longestStreak,
  totals,
  type DayStatus,
  type Totals,
} from "@/lib/progress";

type ProgressValue = {
  ready: boolean;
  records: DayRecord[];
  days: Map<number, DayRecord>;
  currentDay: number;
  streak: number;
  longestStreak: number;
  totals: Totals;
  statusOf: (day: number) => DayStatus;
};

const EMPTY: ProgressValue = {
  ready: false,
  records: [],
  days: new Map(),
  currentDay: 1,
  streak: 0,
  longestStreak: 0,
  totals: {
    problemsSolved: 0,
    totalAttempts: 0,
    accuracy: 0,
    daysComplete: 0,
    msElapsed: 0,
  },
  statusOf: () => "locked",
};

const ProgressContext = createContext<ProgressValue>(EMPTY);

export function ProgressProvider({ children }: { children: ReactNode }) {
  // `undefined` while loading (and during SSR); an array once IndexedDB responds.
  const records = useLiveQuery(() => db.days.toArray(), []);

  const value = useMemo<ProgressValue>(() => {
    if (!records) return EMPTY;

    const days = new Map(records.map((r) => [r.day, r]));
    return {
      ready: true,
      records,
      days,
      currentDay: currentDay(days),
      streak: currentStreak(records),
      longestStreak: longestStreak(records),
      totals: totals(records),
      statusOf: (day: number) => dayStatus(day, days),
    };
  }, [records]);

  return <ProgressContext value={value}>{children}</ProgressContext>;
}

export function useProgress(): ProgressValue {
  return useContext(ProgressContext);
}
