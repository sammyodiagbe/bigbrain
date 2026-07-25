/**
 * Seeded pseudo-random number generation.
 *
 * Every problem in the app is produced by a pure generator driven by one of
 * these. Seeding from `(day, index)` is what makes a day reproducible: reload
 * day 7 and you get the same ten problems, in the same order, with the same
 * numbers. Without it a refresh would silently reroll the day and progress
 * would mean nothing.
 */

export type Rng = {
  /** Uniform float in [0, 1). */
  next(): number;
  /** Uniform integer in [min, max], inclusive on both ends. */
  int(min: number, max: number): number;
  /** Uniform integer in [min, max] excluding 0 — the usual want for coefficients. */
  nonZeroInt(min: number, max: number): number;
  /** Uniform element of `items`. Throws on an empty array. */
  choice<T>(items: readonly T[]): T;
  /** `n` distinct elements of `items`. Throws if `n` exceeds the pool. */
  sample<T>(items: readonly T[], n: number): T[];
  /** A new array with the elements shuffled. Does not mutate the input. */
  shuffle<T>(items: readonly T[]): T[];
  /** True with probability `p` (default 0.5). */
  bool(p?: number): boolean;
  /** Either `1` or `-1`. */
  sign(): number;
};

/**
 * mulberry32 — a small, fast, well-distributed 32-bit PRNG.
 * Chosen over `Math.random` because it is seedable, and over larger PRNGs
 * because problem generation needs reproducibility, not cryptographic quality.
 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * FNV-1a over a string. Used to turn a seed key like `"12:3"` into the integer
 * mulberry32 wants, while keeping nearby keys far apart in seed space.
 */
export function hashSeed(key: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function createRng(seed: number | string): Rng {
  const next = mulberry32(typeof seed === "string" ? hashSeed(seed) : seed);

  const int = (min: number, max: number): number => {
    if (max < min) throw new Error(`rng.int: empty range [${min}, ${max}]`);
    return min + Math.floor(next() * (max - min + 1));
  };

  const choice = <T,>(items: readonly T[]): T => {
    if (items.length === 0) throw new Error("rng.choice: empty array");
    return items[int(0, items.length - 1)];
  };

  const shuffle = <T,>(items: readonly T[]): T[] => {
    // Fisher-Yates, on a copy.
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  return {
    next,
    int,
    choice,
    shuffle,
    nonZeroInt(min, max) {
      if (min === 0 && max === 0) {
        throw new Error("rng.nonZeroInt: range [0, 0] contains only zero");
      }
      // Rejection sampling: the range is small and 0 is at most one value, so
      // this terminates quickly and keeps the distribution uniform.
      let v = int(min, max);
      while (v === 0) v = int(min, max);
      return v;
    },
    sample(items, n) {
      if (n > items.length) {
        throw new Error(`rng.sample: need ${n} but pool has ${items.length}`);
      }
      return shuffle(items).slice(0, n);
    },
    bool(p = 0.5) {
      return next() < p;
    },
    sign() {
      return next() < 0.5 ? -1 : 1;
    },
  };
}

/**
 * The canonical seed for a problem slot. Both the day page and any "regenerate
 * this problem" affordance must derive their RNG from this so the mapping from
 * slot to problem stays stable.
 */
export function problemSeed(day: number, index: number): string {
  return `bigbrain:d${day}:p${index}`;
}
