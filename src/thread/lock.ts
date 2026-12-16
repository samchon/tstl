//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ILockable } from "../base/thread/ILockable";

/**
 * Acquire every lock in `items`, waiting until all of them are held.
 *
 * Requests every lock in argument order within one synchronous step, then
 * holds each acquired lock while waiting for the others. C++ `std::lock`
 * avoids deadlock; this function deadlocks when another caller holds one of
 * `items` and waits for one that this function has acquired. When a `lock()`
 * call rejects, the returned promise rejects with its error and the other
 * requests stay held or queued; C++ `std::lock` releases the acquired locks.
 *
 * @param items Locks to acquire.
 */
export async function lock(...items: Pick<ILockable, "lock">[]): Promise<void> {
  const promises: Promise<void>[] = [];
  for (const mtx of items) promises.push(mtx.lock());

  await Promise.all(promises);
}
