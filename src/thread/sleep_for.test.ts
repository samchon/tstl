import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";

import { sleep_for } from "./sleep_for";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

void test("resolves when the duration elapses, and a nonpositive one on the next timer", async () => {
  const log: string[] = [];
  void sleep_for(50).then(() => log.push("50"));
  void sleep_for(-10).then(() => log.push("-10"));
  await Promise.resolve();
  assert.deepEqual(log, []);

  await vi.advanceTimersByTimeAsync(0);
  assert.deepEqual(log, ["-10"]);
  await vi.advanceTimersByTimeAsync(49);
  assert.deepEqual(log, ["-10"]);
  await vi.advanceTimersByTimeAsync(1);
  assert.deepEqual(log, ["-10", "50"]);
});

void test("waits the whole of a duration beyond the longest timer delay", async () => {
  // 2^32 MS IS TWICE THE LONGEST DELAY OF ONE TIMER, 2^31 - 1, PLUS 2
  let done: boolean = false;
  void sleep_for(2 ** 32).then(() => {
    done = true;
  });
  await vi.advanceTimersByTimeAsync(2 ** 32 - 1);
  assert.equal(done, false);
  await vi.advanceTimersByTimeAsync(1);
  assert.equal(done, true);
});

void test("ignores a change of the system clock", async () => {
  let done: boolean = false;
  void sleep_for(50).then(() => {
    done = true;
  });
  vi.setSystemTime(Date.now() - 1_000);
  await vi.advanceTimersByTimeAsync(50);
  assert.equal(done, true);
});

void test("never ends an infinite duration", async () => {
  let done: boolean = false;
  void sleep_for(Infinity).then(() => {
    done = true;
  });
  await vi.advanceTimersByTimeAsync(1_000);
  assert.equal(done, false);
  assert.equal(vi.getTimerCount(), 0);
});
