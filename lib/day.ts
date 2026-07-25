/**
 * Assembling a day's ten problems.
 *
 * Day 1 is the placement test. Days 2-100 are a window onto the ladder: the
 * entry rung earned at placement maps to day 2, the top of the ladder maps to
 * day 100, and each day draws from a small band around its position.
 *
 * Each day mixes the current band with review of earlier rungs. Practising only
 * the newest skill is how the previous week quietly rots; a fixed share of
 * review keeps old rungs alive without stalling progress.
 */

import { createRng, problemSeed, type Rng } from "./rng";
import { placementProblems } from "./generators/placement";
import { COVERED_RUNGS, generatorFor } from "./generators";
import { LADDER, rungIndex } from "./ladder";
import { PROBLEMS_PER_DAY, TOTAL_DAYS, type Problem } from "./types";

export const PLACEMENT_DAY = 1;

/**
 * The ladder positions a given day draws from.
 *
 * Exported for testing: the mapping is the part most likely to drift.
 */
export function rungsForDay(day: number, entryRung: number): string[] {
  /*
   * Planning happens over rungs that actually have generators, not over the
   * whole ladder.
   *
   * Pacing across all 50 rungs looked reasonable on paper but produced twelve
   * consecutive days of nothing but chain rule. Three faults compounded:
   * uncovered rungs silently fell back onto whichever covered rung sat below
   * them; the band was clamped at the entry rung, so its downward jitter had
   * nowhere to go; and the review range collapsed to a single point while the
   * focus sat near the entry. Walking the teachable rungs directly removes all
   * three, and makes the pace honest about how much material exists.
   */
  const covered = COVERED_RUNGS.map(rungIndex).sort((a, b) => a - b);
  const ahead = covered.filter((i) => i >= entryRung);

  /*
   * Only the rungs just below the entry point count as review. Drawing from the
   * whole ladder below meant someone placed at chain rule got times tables as
   * "revision" — material they demonstrably placed out of, which reads as
   * filler rather than reinforcement.
   */
  const FOUNDATION_DEPTH = 3;
  const foundations = covered.filter(
    (i) => i < entryRung && i >= entryRung - FOUNDATION_DEPTH,
  );

  // Someone placing above everything written so far still needs a syllabus, and
  // it should be the hardest material available — not the whole ladder from
  // arithmetic up.
  const teachable = ahead.length > 0 ? ahead : covered.slice(-FOUNDATION_DEPTH - 1);
  if (teachable.length === 0) return [];

  const progress = (day - 2) / Math.max(1, TOTAL_DAYS - 2);
  const focusPos = Math.round(progress * (teachable.length - 1));

  const rng = createRng(`bigbrain:day-plan:${day}:${entryRung}`);
  const at = (pos: number) => LADDER[teachable[clamp(pos, 0, teachable.length - 1)]].id;

  const focus = at(focusPos);

  /*
   * Neighbours must be rungs genuinely different from the focus. Taking
   * `focusPos ± 1` and clamping meant that at either end of the ladder the
   * neighbour collapsed back onto the focus, filling eight of ten slots with a
   * single topic. Preferring the rung below and falling forward when there
   * isn't one keeps two distinct neighbours available everywhere.
   */
  const neighbourPool = [focusPos - 1, focusPos + 1, focusPos + 2, focusPos - 2]
    .filter((pos) => pos >= 0 && pos < teachable.length && pos !== focusPos)
    .map(at)
    .filter((id) => id !== focus);

  const next = neighbourPool[0] ?? focus;
  const previous = neighbourPool[1] ?? next;

  // Everything already studied, plus anything placed out of, is fair review.
  const reviewPool = [
    ...teachable.slice(0, Math.max(1, focusPos)),
    ...foundations,
  ].map((i) => LADDER[i].id);

  const slots: string[] = [];

  // The day leans on the current rung without being consumed by it. Alternating
  // whether the neighbour is the next rung or the previous one keeps
  // consecutive days from reading as the same day twice.
  const leanForward = day % 2 === 0;
  slots.push(focus, focus, focus, focus);
  slots.push(leanForward ? next : previous, leanForward ? next : previous);
  slots.push(leanForward ? previous : next);

  for (let i = slots.length; i < PROBLEMS_PER_DAY; i++) {
    slots.push(reviewPool.length > 0 ? rng.choice(reviewPool) : focus);
  }

  return ensureVariety(slots, rng, [...reviewPool, next, previous]);
}

/**
 * Guarantees a day is never a single topic ten times over.
 *
 * With sparse coverage the neighbours of a focus rung can all resolve back to
 * the focus itself, which is how a day collapses. Replacing duplicates from the
 * wider pool costs nothing when the day is already varied.
 */
function ensureVariety(slots: string[], rng: Rng, pool: string[]): string[] {
  const MIN_DISTINCT = 3;
  /** No topic may fill more than half a day, however the planner arrived at it. */
  const MAX_SHARE = 5;

  const alternatives = [...new Set(pool)];
  const out = [...slots];

  const countOf = (id: string) => out.filter((s) => s === id).length;

  for (let guard = 0; guard < 40; guard++) {
    const distinct = new Set(out);
    const overused = [...distinct].find((id) => countOf(id) > MAX_SHARE);
    if (distinct.size >= MIN_DISTINCT && !overused) break;

    // Prefer a topic that is absent, then one that is merely under-represented.
    const unused = alternatives.filter((id) => !distinct.has(id));
    const under = alternatives.filter((id) => countOf(id) < MAX_SHARE);
    const candidates = unused.length > 0 ? unused : under;
    if (candidates.length === 0) break;

    // Replace from the back, so the focus problems at the front survive.
    const target = overused
      ? out.lastIndexOf(overused)
      : out.length - 1 - (guard % Math.max(1, out.length - 4));
    if (target < 0) break;
    out[target] = rng.choice(candidates);
  }

  return out;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Builds a day. `entryRung` comes from placement and is ignored for day 1.
 *
 * Deterministic: the same day and entry rung always produce the same ten
 * problems, so a reload never rerolls work in progress.
 */
export function generateDay(day: number, entryRung = 0): Problem[] {
  if (day === PLACEMENT_DAY) {
    return placementProblems((index) => createRng(problemSeed(day, index)), day);
  }

  return rungsForDay(day, entryRung).map((rungId, index) => {
    const { generate } = generatorFor(rungId);
    return generate(createRng(problemSeed(day, index)), day, index);
  });
}

export function isDayAvailable(day: number): boolean {
  return day >= 1 && day <= TOTAL_DAYS;
}
