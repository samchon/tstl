//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ILockable } from "../base/thread/ILockable";

/**
 * Start acquiring each mutex and wait until every acquisition succeeds. The
 * caller is responsible for releasing each acquired lock.
 *
 * @param items Mutexes to acquire.
 */
export async function lock(...items: Pick<ILockable, "lock">[]): Promise<void> {
  const promises: Promise<void>[] = [];
  for (const mtx of items) promises.push(mtx.lock());

  await Promise.all(promises);
}
