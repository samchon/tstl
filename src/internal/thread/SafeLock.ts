//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Functions that run a callback between acquiring and releasing a lock.
 */
export namespace SafeLock {
  /**
   * Acquire with `locker`, run `lambda`, then release with `unlocker`.
   *
   * The returned promise rejects with the error of `locker`, `lambda` or
   * `unlocker`; an error of `unlocker` replaces one of `lambda`.
   *
   * @param locker Function that acquires the lock.
   * @param unlocker Function that releases the lock.
   * @param lambda Callback to run while the lock is held; a returned promise
   * is awaited.
   */
  export async function lock(
    locker: () => Promise<void>,
    unlocker: () => Promise<void>,
    lambda: () => unknown,
  ): Promise<void> {
    await locker();
    await _Process(unlocker, lambda);
  }

  /**
   * Run `lambda` between `locker` and `unlocker` if `locker` acquires the lock.
   *
   * The returned promise rejects with the error of `locker`, `lambda` or
   * `unlocker`; an error of `unlocker` replaces one of `lambda`.
   *
   * @param locker Function that tries to acquire the lock and resolves to
   * whether it did.
   * @param unlocker Function that releases the lock.
   * @param lambda Callback to run while the lock is held; a returned promise
   * is awaited.
   * @returns Promise resolving to `false` without running `lambda` when
   * `locker` resolves to `false`, or to `true` after `lambda` completes and the
   * lock is released.
   */
  export async function try_lock(
    locker: () => Promise<boolean>,
    unlocker: () => Promise<void>,
    lambda: () => unknown,
  ): Promise<boolean> {
    // AN UNTYPED NON-BOOLEAN RESULT COUNTS AS ACQUIRED
    // lint-disable-next-line typescript/no-unnecessary-boolean-literal-compare
    if ((await locker()) === false) return false;

    await _Process(unlocker, lambda);
    return true;
  }

  /**
   * Run `lambda`, then release with `unlocker` whether it completes or fails.
   *
   * @param unlocker Function that releases the lock.
   * @param lambda Callback to run; a returned promise is awaited.
   */
  async function _Process(
    unlocker: () => Promise<void>,
    lambda: () => unknown,
  ): Promise<void> {
    // PROCESS THE CRITICAL SECTION
    try {
      await lambda();
    } catch (error) {
      await unlocker();
      throw error;
    }

    // TERMINATE THE CRITICAL SECTION
    await unlocker();
  }
}
