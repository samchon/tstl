//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================

/**
 * Resolve after a timer of the requested duration. A nonpositive duration
 * resolves on a later timer turn.
 *
 * @param ms Duration in milliseconds.
 */
export function sleep_for(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, Math.max(0, ms));
  });
}
