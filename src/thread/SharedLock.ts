//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ISharedLockable } from "../base/thread/ISharedLockable";
import { ISharedTimedLockable } from "../base/thread/ISharedTimedLockable";
import { SafeLock } from "../internal/thread/SafeLock";

/**
 * Functions that run a callback while holding a shared lock.
 *
 * Replaces C++ `std::shared_lock`, an object that owns a lock until its
 * destruction. Each function acquires the lock, runs the callback and releases
 * the lock when the callback returns, throws or settles its promise.
 */
export class SharedLock {}

/**
 * Functions that run a callback while holding a shared lock.
 *
 * Replaces C++ `std::shared_lock`, an object that owns a lock until its
 * destruction. Each function acquires the lock, runs the callback and releases
 * the lock when the callback returns, throws or settles its promise.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export namespace SharedLock {
  /**
   * Acquire a shared lock of `mutex`, run `closure`, then release it.
   *
   * The returned promise resolves after the release. It rejects with the
   * error of `mutex.lock_shared()`, `closure` or `mutex.unlock_shared()`; an
   * error of `mutex.unlock_shared()` replaces one of `closure`.
   *
   * @param mutex Lock to acquire.
   * @param closure Callback to run while the lock is held.
   */
  export function lock<
    Mutex extends Pick<ISharedLockable, "lock_shared" | "unlock_shared">,
  >(mutex: Mutex, closure: Closure): Promise<void> {
    return SafeLock.lock(
      () => mutex.lock_shared(),
      () => mutex.unlock_shared(),
      closure,
    );
  }

  /**
   * Run `closure` under a shared lock of `mutex` acquired without waiting.
   *
   * Acquires the lock with `mutex.try_lock_shared()` and releases it after
   * `closure`. The returned promise rejects with the error of
   * `mutex.try_lock_shared()`, `closure` or `mutex.unlock_shared()`; an error
   * of `mutex.unlock_shared()` replaces one of `closure`.
   *
   * @param mutex Lock to acquire.
   * @param closure Callback to run while the lock is held.
   * @returns Promise resolving to `false` without running `closure` when the
   * lock is not acquired, or to `true` after `closure` completes and the lock
   * is released.
   */
  export function try_lock<
    Mutex extends Pick<ISharedLockable, "try_lock_shared" | "unlock_shared">,
  >(mutex: Mutex, closure: Closure): Promise<boolean> {
    return SafeLock.try_lock(
      () => mutex.try_lock_shared(),
      () => mutex.unlock_shared(),
      closure,
    );
  }

  /**
   * Run `closure` under a shared lock of `mutex`, waiting at most `ms`.
   *
   * Acquires the lock with `mutex.try_lock_shared_for(ms)` and releases it
   * after `closure`. The returned promise rejects with the error of
   * `mutex.try_lock_shared_for()`, `closure` or `mutex.unlock_shared()`; an
   * error of `mutex.unlock_shared()` replaces one of `closure`.
   *
   * @param mutex Lock to acquire.
   * @param ms Maximum wait for the lock in milliseconds, in the domain that
   * `mutex.try_lock_shared_for()` accepts.
   * @param closure Callback to run while the lock is held.
   * @returns Promise resolving to `false` without running `closure` when the
   * time elapses first, or to `true` after `closure` completes and the lock is
   * released.
   */
  export function try_lock_for<
    Mutex extends Pick<
      ISharedTimedLockable,
      "try_lock_shared_for" | "unlock_shared"
    >,
  >(mutex: Mutex, ms: number, closure: Closure): Promise<boolean> {
    return SafeLock.try_lock(
      () => mutex.try_lock_shared_for(ms),
      () => mutex.unlock_shared(),
      closure,
    );
  }

  /**
   * Run `closure` under a shared lock of `mutex`, waiting until `at`.
   *
   * Acquires the lock with `mutex.try_lock_shared_until(at)` and releases it
   * after `closure`. The returned promise rejects with the error of
   * `mutex.try_lock_shared_until()`, `closure` or `mutex.unlock_shared()`; an
   * error of `mutex.unlock_shared()` replaces one of `closure`.
   *
   * @param mutex Lock to acquire.
   * @param at Deadline for the lock on the system clock, in the domain that
   * `mutex.try_lock_shared_until()` accepts.
   * @param closure Callback to run while the lock is held.
   * @returns Promise resolving to `false` without running `closure` when the
   * deadline passes first, or to `true` after `closure` completes and the
   * lock is released.
   */
  export function try_lock_until<
    Mutex extends Pick<
      ISharedTimedLockable,
      "try_lock_shared_until" | "unlock_shared"
    >,
  >(mutex: Mutex, at: Date, closure: Closure): Promise<boolean> {
    return SafeLock.try_lock(
      () => mutex.try_lock_shared_until(at),
      () => mutex.unlock_shared(),
      closure,
    );
  }

  /**
   * Callback run while the lock is held; a returned promise is awaited.
   */
  // THE RELEASED DECLARATION LETS THE CLOSURE RETURN void OR A PROMISE
  // lint-disable-next-line typescript/no-invalid-void-type
  type Closure = () => void | Promise<void>;
}
