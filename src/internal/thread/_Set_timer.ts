//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================

/**
 * Call a function once `ms` milliseconds later, unless canceled.
 *
 * Runs on `setTimeout()` timers. A nonpositive, infinite or `NaN` `ms` makes
 * the call on the next timer turn. A finite `ms` above `2^31 - 1`, the longest
 * delay of a timer, runs on consecutive timers until the whole duration
 * elapses.
 *
 * @param ms Duration in milliseconds.
 * @param callback Function to call.
 * @returns A function that clears the pending timer, so that `callback` is not
 * called and no timer keeps the process alive. Does nothing after the call.
 */
export function _Set_timer(ms: number, callback: () => void): () => void {
  let timer: ReturnType<typeof setTimeout>;
  const wait = (rest: number): void => {
    // A LONGER DELAY ENDS A TIMER AT ONCE, SO WAIT IN STEPS OF THE LONGEST
    if (rest > MAX_TIMER_DELAY && Number.isFinite(rest))
      timer = setTimeout(() => wait(rest - MAX_TIMER_DELAY), MAX_TIMER_DELAY);
    else timer = setTimeout(callback, Math.max(0, rest));
  };
  wait(ms);

  return () => clearTimeout(timer);
}

/**
 * Longest delay of a `setTimeout()` timer in milliseconds.
 */
const MAX_TIMER_DELAY: number = 2 ** 31 - 1;
