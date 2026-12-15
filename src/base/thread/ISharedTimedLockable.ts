//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { ISharedLockable } from "./ISharedLockable";

/**
 * Lock with exclusive and shared modes and timed acquisition.
 *
 * Corresponds to the C++ *SharedTimedLockable* requirements together with
 * *TimedLockable*. Each operation returns a promise.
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
   * The wait runs on a `setTimeout()` timer, so an `ms` above `2^31 - 1`,
   * infinite or `NaN` ends it on the next timer turn, as a nonpositive `ms`
   * does.
   *
   * @param ms Maximum wait in milliseconds, from `0` to `2^31 - 1`.
   * @returns Promise resolving to `true` when the lock is acquired in time, or
   * `false` when the time elapses first.
   */
  try_lock_for(ms: number): Promise<boolean>;

  /**
   * Try to acquire the exclusive lock, waiting until `at` at most.
   *
   * The wait runs on a `setTimeout()` timer, so an `at` more than `2^31 - 1`
   * ms after the call, or an invalid `Date`, ends it on the next timer turn,
   * as a past `at` does.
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
   * The wait runs on a `setTimeout()` timer, so an `ms` above `2^31 - 1`,
   * infinite or `NaN` ends it on the next timer turn, as a nonpositive `ms`
   * does.
   *
   * @param ms Maximum wait in milliseconds, from `0` to `2^31 - 1`.
   * @returns Promise resolving to `true` when the lock is acquired in time, or
   * `false` when the time elapses first.
   */
  try_lock_shared_for(ms: number): Promise<boolean>;

  /**
   * Try to acquire a shared lock, waiting until `at` at most.
   *
   * The wait runs on a `setTimeout()` timer, so an `at` more than `2^31 - 1`
   * ms after the call, or an invalid `Date`, ends it on the next timer turn,
   * as a past `at` does.
   *
   * @param at Deadline on the system clock, at most `2^31 - 1` ms after the
   * call.
   * @returns Promise resolving to `true` when the lock is acquired in time, or
   * `false` when the deadline passes first.
   */
  try_lock_shared_until(at: Date): Promise<boolean>;
}
