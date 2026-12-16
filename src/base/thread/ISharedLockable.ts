//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { ILockable } from "./ILockable";

/**
 * Lock with exclusive and shared modes, whose operations return promises.
 *
 * Corresponds to the C++ *SharedLockable* requirements together with
 * *Lockable*. Any number of callers can hold the shared lock at once, but
 * never while a caller holds the exclusive lock.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface ISharedLockable extends ILockable {
  /* ---------------------------------------------------------
        WRITE LOCK
    --------------------------------------------------------- */
  /**
   * Acquire the exclusive lock, waiting while any lock is held.
   *
   * The returned promise resolves when the caller holds the lock. Release it
   * with `unlock()`.
   */
  lock(): Promise<void>;

  /**
   * Try to acquire the exclusive lock without waiting.
   *
   * @returns Promise resolving to `true` when the lock is acquired, or `false`
   * when acquiring it would wait.
   */
  try_lock(): Promise<boolean>;

  /**
   * Release the exclusive lock.
   *
   * The call throws by rejecting the returned promise.
   *
   * @throws {@link InvalidArgument} when the mutex is not locked exclusively,
   * for the mutexes of TSTL.
   */
  unlock(): Promise<void>;

  /* ---------------------------------------------------------
        READ LOCK
    --------------------------------------------------------- */
  /**
   * Acquire a shared lock, waiting while the exclusive lock is held.
   *
   * The returned promise resolves when the caller holds the lock. Release it
   * with `unlock_shared()`.
   */
  lock_shared(): Promise<void>;

  /**
   * Try to acquire a shared lock without waiting.
   *
   * @returns Promise resolving to `true` when the lock is acquired, or `false`
   * when acquiring it would wait.
   */
  try_lock_shared(): Promise<boolean>;

  /**
   * Release one shared lock.
   *
   * The call throws by rejecting the returned promise.
   *
   * @throws {@link InvalidArgument} when the mutex holds no shared lock, for
   * the mutexes of TSTL.
   */
  unlock_shared(): Promise<void>;
}
