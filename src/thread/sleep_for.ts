//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================

/**
 * Wait for `ms` milliseconds.
 *
 * The wait runs on a `setTimeout()` timer, so an `ms` above `2^31 - 1`,
 * infinite or `NaN` ends it on the next timer turn, as a nonpositive `ms`
 * does.
 *
 * @param ms Duration in milliseconds, from `0` to `2^31 - 1`.
 */
export function sleep_for(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, Math.max(0, ms));
  });
}
