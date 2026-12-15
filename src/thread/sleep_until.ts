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
 * the system clock does not move the wake-up. A past `at` resolves on the
 * next timer turn.
 *
 * @param at Time to wait for, on the system clock.
 */
export function sleep_until(at: Date): Promise<void> {
  const now: Date = new Date();
  const ms: number = at.getTime() - now.getTime(); // MILLISECONDS TO WAIT

  return sleep_for(ms); // CONVERT TO THE SLEEP_FOR
}
