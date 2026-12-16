//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Kind of a queued waiter.
 */
export const enum LockType {
  /**
   * Untimed waiter, whose handler takes no argument.
   */
  HOLD,
  /**
   * Timed waiter, whose handler takes whether the wait succeeded.
   */
  KNOCK,
}
