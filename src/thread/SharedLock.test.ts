import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";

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
