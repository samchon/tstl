//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { _Set_timer } from "../internal/thread/_Set_timer";
import { _System_clock } from "../internal/thread/_System_clock";

/**
 * Wait until the time `at`.
 *
 * The wait runs on `setTimeout()` timers. It lasts until the system clock
 * reaches `at`, also when that clock is set back. A forward change takes effect
 * at the next timer only, where C++ follows it at once. A past `at` or an
 * invalid `Date` ends the wait on the next timer turn.
 *
 * @param at Time to wait for, on the system clock.
 */
export function sleep_until(at: Date): Promise<void> {
  return new Promise((resolve) => {
    _Set_timer(at.getTime(), _System_clock, resolve);
  });
}
