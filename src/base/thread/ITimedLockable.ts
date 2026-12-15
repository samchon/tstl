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
   * @param ms Maximum wait in milliseconds.
   * @returns Promise resolving to `true` when the lock is acquired in time, or
   * `false` when the time elapses first.
   */
  try_lock_for(ms: number): Promise<boolean>;

  /**
   * Try to acquire the exclusive lock, waiting until `at` at most.
   *
   * @param at Deadline on the system clock.
   * @returns Promise resolving to `true` when the lock is acquired in time, or
   * `false` when the deadline passes first.
   */
  try_lock_until(at: Date): Promise<boolean>;
}
