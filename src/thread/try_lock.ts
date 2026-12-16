//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ILockable } from "../base/thread/ILockable";

/**
 * Try to acquire every lock in `items` without waiting, in argument order.
 *
 * Stops at the first lock that is not acquired, and releases the locks
 * acquired before it in reverse order, as C++ `std::try_lock` does. When a
 * `try_lock()` call rejects, it releases them the same way, and the returned
 * promise rejects with the error. A lock without `unlock()` stays held.
 *
 * @param items Locks to acquire, in attempt order.
 * @returns Promise resolving to `-1` when every lock is acquired, or to the
 * zero-based index of the first lock that is not.
 */
export async function try_lock(
  ...items: Pick<ILockable, "try_lock">[]
): Promise<number> {
  for (let i: number = 0; i < items.length; ++i) {
    let acquired: boolean;
    try {
      // AN UNTYPED NON-BOOLEAN RESULT COUNTS AS ACQUIRED
      // lint-disable-next-line typescript/no-unnecessary-boolean-literal-compare
      acquired = (await items[i].try_lock()) !== false;
    } catch (error) {
      await _Unlock(items, i);
      throw error;
    }
    if (!acquired) {
      await _Unlock(items, i);
      return i;
    }
  }
  return -1;
}

/**
 * Release the first `count` locks of `items` in reverse order.
 *
 * Skips each lock without `unlock()`.
 *
 * @param items Locks, in acquisition order.
 * @param count Number of acquired locks.
 */
async function _Unlock(
  items: Pick<ILockable, "try_lock">[],
  count: number,
): Promise<void> {
  for (let i: number = count - 1; i >= 0; --i) {
    const mtx: Partial<ILockable> = items[i];
    if (typeof mtx.unlock === "function") await mtx.unlock();
  }
}
