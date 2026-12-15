//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ILockable } from "../base/thread/ILockable";

/**
 * Attempt to acquire the mutexes in argument order. Stop at the first failure.
 * Earlier acquisitions remain held.
 *
 * @param items Mutexes to acquire, in attempt order.
 * @returns The index of the first failure, or `-1` if every lock was acquired.
 */
export async function try_lock(
  ...items: Pick<ILockable, "try_lock">[]
): Promise<number> {
  for (let i: number = 0; i < items.length; ++i)
    if ((await items[i].try_lock()) === false) return i;

  return -1;
}
