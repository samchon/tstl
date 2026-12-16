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
 * Stops at the first lock that is not acquired. The locks acquired before it
 * stay held, where C++ `std::try_lock` releases them. When a `try_lock()` call
 * rejects, the returned promise rejects with its error and the earlier locks
 * stay held.
 *
 * @param items Locks to acquire, in attempt order.
 * @returns Promise resolving to `-1` when every lock is acquired, or to the
 * zero-based index of the first lock that is not.
 */
export async function try_lock(
  ...items: Pick<ILockable, "try_lock">[]
): Promise<number> {
  for (let i: number = 0; i < items.length; ++i)
    // AN UNTYPED NON-BOOLEAN RESULT COUNTS AS ACQUIRED
    // lint-disable-next-line typescript/no-unnecessary-boolean-literal-compare
    if ((await items[i].try_lock()) === false) return i;

  return -1;
}
