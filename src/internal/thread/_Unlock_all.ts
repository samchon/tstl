//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { ILockable } from "../../base/thread/ILockable";

/**
 * Release locks in the reverse order of their acquisition.
 *
 * Skips a lock without `unlock()`. A rejected release does not keep the others
 * held: every lock is tried before the first rejection propagates.
 *
 * @param held Locks to release, in the order of their acquisition.
 */
export async function _Unlock_all(
  held: Pick<ILockable, "try_lock">[],
): Promise<void> {
  const errors: unknown[] = [];
  for (let i: number = held.length - 1; i >= 0; --i) {
    const mtx: Partial<ILockable> = held[i];
    try {
      await mtx.unlock?.();
    } catch (error) {
      errors.push(error);
    }
  }
  if (errors.length !== 0) throw errors[0];
}
