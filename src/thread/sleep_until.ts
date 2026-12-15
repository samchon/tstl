//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { sleep_for } from "./sleep_for";

/**
 * Wait until the time `at`.
 *
 * Converts `at` to a delay from the time of the call, so a later change of
 * the system clock does not move the wake-up.
 *
 * The wait runs on a `setTimeout()` timer, so an `at` more than `2^31 - 1` ms
 * after the call, or an invalid `Date`, ends it on the next timer turn, as a
 * past `at` does.
 *
 * @param at Time to wait for, on the system clock, at most `2^31 - 1` ms after
 * the call.
 */
export function sleep_until(at: Date): Promise<void> {
  const now: Date = new Date();
  const ms: number = at.getTime() - now.getTime(); // MILLISECONDS TO WAIT

  return sleep_for(ms); // CONVERT TO THE SLEEP_FOR
}
