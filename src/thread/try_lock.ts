//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ILockable } from "../base/thread/ILockable";
import { _Unlock_all } from "../internal/thread/_Unlock_all";

/**
 * Try to acquire every lock in `items` without waiting, in argument order.
 *
 * Stops at the first lock that is not acquired, and releases the locks
 * acquired before it in reverse order, as C++ `std::try_lock` does. When a
 * `try_lock()` call rejects, it releases them the same way, and the returned
 * promise rejects with the error. A rejected release does not keep the others
 * held, and the returned promise rejects with its error. A lock without
 * `unlock()` stays held.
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
      acquired = await items[i].try_lock();
    } catch (error) {
      // THE CALLER GETS THE REASON THE ACQUISITION FAILED, NOT THE RELEASE
      await _Unlock_all(items.slice(0, i)).catch(() => {});
      throw error;
    }
    if (!acquired) {
      await _Unlock_all(items.slice(0, i));
      return i;
    }
  }
  return -1;
}
