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

  /* ---------------------------------------------------------
        READ LOCK
    --------------------------------------------------------- */
  /**
   * Try to acquire a shared lock, waiting at most `ms` milliseconds.
   *
   * @param ms Maximum wait in milliseconds.
   * @returns Promise resolving to `true` when the lock is acquired in time, or
   * `false` when the time elapses first.
   */
  try_lock_shared_for(ms: number): Promise<boolean>;

  /**
   * Try to acquire a shared lock, waiting until `at` at most.
   *
   * @param at Deadline on the system clock.
   * @returns Promise resolving to `true` when the lock is acquired in time, or
   * `false` when the deadline passes first.
   */
  try_lock_shared_until(at: Date): Promise<boolean>;
}
