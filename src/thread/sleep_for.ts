//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================

/**
 * Wait for `ms` milliseconds.
 *
 * The wait runs on a `setTimeout()` timer. A nonpositive, infinite or `NaN`
 * `ms` ends it on the next timer turn, and so does an `ms` above `2^31 - 1` in
 * Node.js, where browsers wrap such an `ms` to a signed 32-bit integer.
 *
 * @param ms Duration in milliseconds, from `0` to `2^31 - 1`.
 */
export function sleep_for(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, Math.max(0, ms));
  });
}
