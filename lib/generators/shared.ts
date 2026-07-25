/** Helpers shared by the generator modules. */

import type { Problem, Subject } from "../types";

/** Trims the boilerplate every generator would otherwise repeat. */
export function build(
  topic: string,
  subject: Subject,
  day: number,
  index: number,
  fields: Omit<Problem, "id" | "day" | "index" | "topic" | "subject">,
): Problem {
  return { id: `${day}-${index}`, day, index, topic, subject, ...fields };
}

/**
 * Formats a power of x the way it would be written by hand: `x^1` becomes `x`
 * and `x^0` disappears entirely. Trailing exponents of one are correct but read
 * as working someone forgot to finish.
 */
export function xPower(exponent: number): string {
  if (exponent === 0) return "";
  if (exponent === 1) return "x";
  return `x^{${exponent}}`;
}

/** Renders a signed term for display: `+ 3`, `- 3`, dropping a unit coefficient. */
export function signed(value: number, symbol = ""): string {
  const magnitude = symbol && Math.abs(value) === 1 ? "" : String(Math.abs(value));
  return `${value < 0 ? "-" : "+"} ${magnitude}${symbol}`;
}

/** Rounds for display without printing floating-point noise. */
export function tidy(value: number, places = 4): number {
  return Number(value.toFixed(places));
}
