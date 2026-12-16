//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { ILockable } from "./ILockable";

/**
 * Exclusive lock with timed acquisition, whose operations return promises.
 *
 * Corresponds to the C++ *TimedLockable* requirements.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface ITimedLockable extends ILockable {
  /**
   * Try to acquire the exclusive lock, waiting at most `ms` milliseconds.
   *
   * The wait runs on `setTimeout()` timers. A nonpositive, infinite or `NaN`
   * `ms` ends it on the next timer turn.
   *
   * @param ms Maximum wait in milliseconds.
   * @returns Promise resolving to `true` when the lock is acquired in time, or
   * `false` when the time elapses first.
   */
  try_lock_for(ms: number): Promise<boolean>;

  /**
   * Try to acquire the exclusive lock, waiting until `at` at most.
   *
   * The wait runs on a `setTimeout()` timer for the delay from the call to
   * `at`, so a later change of the system clock does not move the deadline,
   * where C++ follows the change. A past `at` or an invalid `Date` ends the
   * wait on the next timer turn.
   *
   * @param at Deadline on the system clock.
   * @returns Promise resolving to `true` when the lock is acquired in time, or
   * `false` when the deadline passes first.
   */
  try_lock_until(at: Date): Promise<boolean>;
}
