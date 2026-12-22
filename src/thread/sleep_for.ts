//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { _Set_timer } from "../internal/thread/_Set_timer";
import { _Steady_clock } from "../internal/thread/_Steady_clock";

/**
 * Wait for `ms` milliseconds.
 *
 * The wait runs on `setTimeout()` timers against a steady clock, so it never
 * ends early and no change of the system clock affects it. A nonpositive or
 * `NaN` `ms` ends it on the next timer turn. An infinite `ms` never ends it.
 *
 * @param ms Duration in milliseconds.
 */
export function sleep_for(ms: number): Promise<void> {
  return new Promise((resolve) => {
    _Set_timer(_Steady_clock() + ms, _Steady_clock, resolve);
  });
}
