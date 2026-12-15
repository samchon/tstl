import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";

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
