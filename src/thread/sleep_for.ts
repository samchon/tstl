//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================

/**
 * Wait for `ms` milliseconds.
 *
 * The returned promise resolves on a `setTimeout()` timer, so a nonpositive
 * `ms` resolves on the next timer turn.
 *
 * @param ms Duration in milliseconds.
 */
export function sleep_for(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, Math.max(0, ms));
  });
}
