import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";

import { ITimedLockable } from "../base/thread/ITimedLockable";
import { TimedMutex } from "./TimedMutex";
import { UniqueLock } from "./UniqueLock";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

void test("runs the closure under the lock and releases it, even on a throw", async () => {
  const mutex: TimedMutex = new TimedMutex();
  const held: boolean[] = [];
  await UniqueLock.lock(mutex, async () => {
    await Promise.resolve();
    held.push(!(await mutex.try_lock()));
  });
  await assert.rejects(
    UniqueLock.lock(mutex, () => {
      throw new Error("closure");
    }),
    { message: "closure" },
  );
  assert.deepEqual(held, [true]);
  assert.equal(await mutex.try_lock(), true);
});

void test("skips the closure when the lock is not acquired in time", async () => {
  const mutex: TimedMutex = new TimedMutex();
  let runs: number = 0;
  const closure = (): void => {
    ++runs;
  };
  await mutex.lock();
  assert.equal(await UniqueLock.try_lock(mutex, closure), false);
  const late: Promise<boolean> = UniqueLock.try_lock_for(mutex, 50, closure);
  await vi.advanceTimersByTimeAsync(50);
  assert.equal(await late, false);
  assert.equal(runs, 0);

  const until: Promise<boolean> = UniqueLock.try_lock_until(
    mutex,
    new Date(Date.now() + 50),
    closure,
  );
  await mutex.unlock();
  assert.equal(await until, true);
  assert.equal(await UniqueLock.try_lock(mutex, closure), true);
  assert.equal(await UniqueLock.try_lock_for(mutex, 0, closure), true);
  assert.equal(runs, 3);
  assert.equal(await mutex.try_lock(), true);
});

void test("skips the closure only when the attempt resolves to false", async () => {
  for (const result of [0, "", null, undefined]) {
    const log: string[] = [];
    // AN UNTYPED CALLER CAN RESOLVE THE ATTEMPT TO A NON-BOOLEAN
    const attempt = (async () => result) as unknown as () => Promise<boolean>;
    const mutex: ITimedLockable = {
      lock: async (): Promise<void> => {},
      try_lock: attempt,
      try_lock_for: attempt,
      try_lock_until: attempt,
      unlock: async (): Promise<void> => {
        log.push("unlock");
      },
    };
    const closure = (): void => {
      log.push("closure");
    };
    assert.deepEqual(
      [
        await UniqueLock.try_lock(mutex, closure),
        await UniqueLock.try_lock_for(mutex, 10, closure),
        await UniqueLock.try_lock_until(mutex, new Date(), closure),
      ],
      [true, true, true],
    );
    assert.deepEqual(log, [
      "closure",
      "unlock",
      "closure",
      "unlock",
      "closure",
      "unlock",
    ]);
  }
});

void test("types the closure to return nothing or a promise of nothing", async () => {
  const mutex: TimedMutex = new TimedMutex();
  await UniqueLock.lock(mutex, async (): Promise<void> => {});
  // @ts-expect-error -- a closure returning a value is out of the contract
  await UniqueLock.lock(mutex, (): number => 1);
  assert.equal(await mutex.try_lock(), true);
});
