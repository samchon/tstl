//================================================================
/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
/**
 * Exclusive lock whose operations return promises.
 *
 * Corresponds to the C++ *Lockable* requirements. Each operation that blocks
 * in C++ returns a `Promise` that settles when the C++ call would return.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface ILockable {
  /**
   * Acquire the exclusive lock, waiting while it is held.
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
   * @throws {@link InvalidArgument} when the mutex is not locked exclusively.
   */
  unlock(): Promise<void>;
}
