//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================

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
    const wait = (rest: number): void => {
      // A LONGER DELAY ENDS A TIMER AT ONCE, SO WAIT IN STEPS OF THE LONGEST
      if (rest > MAX_TIMER_DELAY && Number.isFinite(rest))
        setTimeout(() => wait(rest - MAX_TIMER_DELAY), MAX_TIMER_DELAY);
      else setTimeout(resolve, Math.max(0, rest));
    };
    wait(ms);
  });
}

/**
 * Longest delay of a `setTimeout()` timer in milliseconds.
 */
const MAX_TIMER_DELAY: number = 2 ** 31 - 1;
