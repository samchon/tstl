import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";

import { ISharedTimedLockable } from "../base/thread/ISharedTimedLockable";
import { SharedLock } from "./SharedLock";
import { SharedTimedMutex } from "./SharedTimedMutex";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

void test("runs the closure under a shared lock and releases it, even on a throw", async () => {
  const mutex: SharedTimedMutex = new SharedTimedMutex();
  const held: boolean[] = [];
  await SharedLock.lock(mutex, async () => {
    held.push(await mutex.try_lock(), await mutex.try_lock_shared());
    await mutex.unlock_shared();
  });
  await assert.rejects(
    SharedLock.lock(mutex, () => {
      throw new Error("closure");
    }),
    { message: "closure" },
  );
  assert.deepEqual(held, [false, true]);
  assert.equal(await mutex.try_lock(), true);
});

void test("skips the closure when the shared lock is not acquired in time", async () => {
  const mutex: SharedTimedMutex = new SharedTimedMutex();
  let runs: number = 0;
  const closure = (): void => {
    ++runs;
  };
  await mutex.lock();
  assert.equal(await SharedLock.try_lock(mutex, closure), false);
  const late: Promise<boolean> = SharedLock.try_lock_for(mutex, 50, closure);
  await vi.advanceTimersByTimeAsync(50);
  assert.equal(await late, false);
  assert.equal(runs, 0);

  const until: Promise<boolean> = SharedLock.try_lock_until(
    mutex,
    new Date(Date.now() + 50),
    closure,
  );
  await mutex.unlock();
  assert.equal(await until, true);
  assert.equal(await SharedLock.try_lock(mutex, closure), true);
  assert.equal(await SharedLock.try_lock_for(mutex, 0, closure), true);
  assert.equal(runs, 3);
  assert.equal(await mutex.try_lock(), true);
});

void test("skips the closure only when the attempt resolves to false", async () => {
  for (const result of [0, "", null, undefined]) {
    const log: string[] = [];
    // AN UNTYPED CALLER CAN RESOLVE THE ATTEMPT TO A NON-BOOLEAN
    const attempt = (async () => result) as unknown as () => Promise<boolean>;
    const mutex: Pick<
      ISharedTimedLockable,
      | "try_lock_shared"
      | "try_lock_shared_for"
      | "try_lock_shared_until"
      | "unlock_shared"
    > = {
      try_lock_shared: attempt,
      try_lock_shared_for: attempt,
      try_lock_shared_until: attempt,
      unlock_shared: async (): Promise<void> => {
        log.push("unlock_shared");
      },
    };
    const closure = (): void => {
      log.push("closure");
    };
    assert.deepEqual(
      [
        await SharedLock.try_lock(mutex, closure),
        await SharedLock.try_lock_for(mutex, 10, closure),
        await SharedLock.try_lock_until(mutex, new Date(), closure),
      ],
      [true, true, true],
    );
    assert.deepEqual(log, [
      "closure",
      "unlock_shared",
      "closure",
      "unlock_shared",
      "closure",
      "unlock_shared",
    ]);
  }
});

void test("types the closure to return nothing or a promise of nothing", async () => {
  const mutex: SharedTimedMutex = new SharedTimedMutex();
  await SharedLock.lock(mutex, async (): Promise<void> => {});
  // @ts-expect-error -- a closure returning a value is out of the contract
  await SharedLock.lock(mutex, (): number => 1);
  assert.equal(await mutex.try_lock(), true);
});
