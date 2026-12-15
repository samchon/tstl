//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { sleep_for } from "./sleep_for";

/**
 * Resolve on a timer at or after the given time.
 *
 * @param at Wall-clock time to wait for.
 */
export function sleep_until(at: Date): Promise<void> {
  const now: Date = new Date();
  const ms: number = at.getTime() - now.getTime(); // MILLISECONDS TO WAIT

  return sleep_for(ms); // CONVERT TO THE SLEEP_FOR
}
