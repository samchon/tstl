import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";

import { TimedMutex } from "./TimedMutex";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

void test("waits for the lock only until the timeout", async () => {
  const mutex: TimedMutex = new TimedMutex();
  assert.equal(await mutex.try_lock(), true);
  const late: Promise<boolean> = mutex.try_lock_for(50);
  const released: Promise<boolean> = mutex.try_lock_until(
    new Date(Date.now() + 100),
  );

  await vi.advanceTimersByTimeAsync(50);
  assert.equal(await late, false);
  await mutex.unlock();
  assert.equal(await released, true);
  assert.equal(vi.getTimerCount(), 0);
  await mutex.unlock();
});

void test("names itself when unlocked while free", async () => {
  await assert.rejects(new TimedMutex().unlock(), {
    message:
      "Error on std.TimedMutex.unlock(): this mutex is free on the unique lock.",
  });
});
