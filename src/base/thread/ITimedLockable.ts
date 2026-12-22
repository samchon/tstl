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
   * The wait runs on timers against a steady clock. A nonpositive or `NaN`
   * `ms` does not wait, and an infinite `ms` waits without a limit.
   *
   * @param ms Maximum wait in milliseconds.
   * @returns Promise resolving to `true` when the lock is acquired in time, or
   * `false` when the time elapses first.
   */
  try_lock_for(ms: number): Promise<boolean>;

  /**
   * Try to acquire the exclusive lock, waiting until `at` at most.
   *
   * The wait lasts until the system clock reaches `at`, also when that clock
   * is set back. A forward change takes effect at the next timer only, where
   * C++ follows it at once. A past `at` or an invalid `Date` does not wait.
   *
   * @param at Deadline on the system clock.
   * @returns Promise resolving to `true` when the lock is acquired in time, or
   * `false` when the deadline passes first.
   */
  try_lock_until(at: Date): Promise<boolean>;
}
