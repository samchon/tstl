//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { ISharedLockable } from "./ISharedLockable";

/**
 * Timed lock with exclusive and shared modes, whose operations return promises.
 *
 * Corresponds to the C++ *SharedTimedLockable* requirements together with
 * *TimedLockable*.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface ISharedTimedLockable extends ISharedLockable {
  /* ---------------------------------------------------------
        WRITE LOCK
    --------------------------------------------------------- */
  /**
   * Try to acquire the exclusive lock, waiting at most `ms` milliseconds.
   *
   * The wait runs on a `setTimeout()` timer. A nonpositive, infinite or `NaN`
   * `ms` ends it on the next timer turn, and so does an `ms` above `2^31 - 1`
   * in Node.js, where browsers wrap such an `ms` to a signed 32-bit integer.
   *
   * @param ms Maximum wait in milliseconds, from `0` to `2^31 - 1`.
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
   * wait on the next timer turn, and so does an `at` more than `2^31 - 1` ms
   * after the call in Node.js, where browsers wrap that delay to a signed
   * 32-bit integer.
   *
   * @param at Deadline on the system clock, at most `2^31 - 1` ms after the
   * call.
   * @returns Promise resolving to `true` when the lock is acquired in time, or
   * `false` when the deadline passes first.
   */
  try_lock_until(at: Date): Promise<boolean>;

  /* ---------------------------------------------------------
        READ LOCK
    --------------------------------------------------------- */
  /**
   * Try to acquire a shared lock, waiting at most `ms` milliseconds.
   *
   * The wait runs on a `setTimeout()` timer. A nonpositive, infinite or `NaN`
   * `ms` ends it on the next timer turn, and so does an `ms` above `2^31 - 1`
   * in Node.js, where browsers wrap such an `ms` to a signed 32-bit integer.
   *
   * @param ms Maximum wait in milliseconds, from `0` to `2^31 - 1`.
   * @returns Promise resolving to `true` when the lock is acquired in time, or
   * `false` when the time elapses first.
   */
  try_lock_shared_for(ms: number): Promise<boolean>;

  /**
   * Try to acquire a shared lock, waiting until `at` at most.
   *
   * The wait runs on a `setTimeout()` timer for the delay from the call to
   * `at`, so a later change of the system clock does not move the deadline,
   * where C++ follows the change. A past `at` or an invalid `Date` ends the
   * wait on the next timer turn, and so does an `at` more than `2^31 - 1` ms
   * after the call in Node.js, where browsers wrap that delay to a signed
   * 32-bit integer.
   *
   * @param at Deadline on the system clock, at most `2^31 - 1` ms after the
   * call.
   * @returns Promise resolving to `true` when the lock is acquired in time, or
   * `false` when the deadline passes first.
   */
  try_lock_shared_until(at: Date): Promise<boolean>;
}
