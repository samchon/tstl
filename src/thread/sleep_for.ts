//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { _Set_timer } from "../internal/thread/_Set_timer";

/**
 * Wait for `ms` milliseconds.
 *
 * The wait runs on `setTimeout()` timers. A nonpositive, infinite or `NaN`
 * `ms` ends it on the next timer turn. A finite `ms` above `2^31 - 1`, the
 * longest delay of a timer, waits on consecutive timers until the whole
 * duration elapses.
 *
 * @param ms Duration in milliseconds.
 */
export function sleep_for(ms: number): Promise<void> {
  return new Promise((resolve) => {
    _Set_timer(ms, resolve);
  });
}
