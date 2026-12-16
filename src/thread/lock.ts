//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ILockable } from "../base/thread/ILockable";
import { sleep_for } from "./sleep_for";

/**
 * Acquire every lock in `items`, waiting until all of them are held.
 *
 * When every lock has `try_lock()` and `unlock()` and none appears twice, it
 * avoids deadlock as C++ `std::lock` does: it waits for one lock, tries the
 * others without waiting, and when one is busy, releases the locks it holds,
 * yields to the next timer turn, and waits for the busy one first. The yield
 * lets concurrent calls that take the locks in other orders finish instead of
 * handing the locks to each other forever. When a call rejects, it releases
 * the locks it holds, and the returned promise rejects with the error.
 *
 * Otherwise, it requests every lock in argument order within one synchronous
 * step, then holds each acquired lock while waiting for the others. It then
 * deadlocks when another caller holds one of `items` and waits for one that
 * this function has acquired. When a `lock()` call rejects, the returned
 * promise rejects with its error and the other requests stay held or queued.
 *
 * @param items Locks to acquire.
 */
export async function lock(...items: Pick<ILockable, "lock">[]): Promise<void> {
  if (
    items.length === 0 ||
    !items.every(_Is_lockable) ||
    new Set<unknown>(items).size !== items.length
  ) {
    // NOTHING TO ACQUIRE, OR NO LOCK CAN BE RELEASED FOR A RETRY
    const promises: Promise<void>[] = [];
    for (const mtx of items) promises.push(mtx.lock());

    await Promise.all(promises);
    return;
  }

  // WAIT ONLY WHILE HOLDING NOTHING
  for (let first: number = 0; ; ) {
    await items[first].lock();

    const held: ILockable[] = [items[first]];
    let busy: number = -1;
    try {
      for (let k: number = 1; k < items.length; ++k) {
        const i: number = (first + k) % items.length;

        // AN UNTYPED NON-BOOLEAN RESULT COUNTS AS ACQUIRED
        // lint-disable-next-line typescript/no-unnecessary-boolean-literal-compare
        if ((await items[i].try_lock()) === false) {
          busy = i;
          break;
        }
        held.push(items[i]);
      }
    } catch (error) {
      await _Unlock(held);
      throw error;
    }
    if (busy === -1) return;

    // RELEASE, YIELD TO THE TIMERS, THEN WAIT FOR THE BUSY ONE FIRST: CALLS
    // THAT BACK OFF IN MIRRORED ORDERS WOULD OTHERWISE HAND THE LOCKS TO EACH
    // OTHER IN MICROTASKS FOREVER
    await _Unlock(held);
    await sleep_for(0);
    first = busy;
  }
}

/**
 * Test whether `mtx` has `try_lock()` and `unlock()` besides `lock()`.
 *
 * @param mtx Lock to test.
 */
function _Is_lockable(mtx: Pick<ILockable, "lock">): mtx is ILockable {
  const lockable: Partial<ILockable> = mtx;
  return (
    typeof lockable.try_lock === "function" &&
    typeof lockable.unlock === "function"
  );
}

/**
 * Release the locks in reverse order.
 *
 * @param held Locks to release, in acquisition order.
 */
async function _Unlock(held: ILockable[]): Promise<void> {
  for (let i: number = held.length - 1; i >= 0; --i) await held[i].unlock();
}
