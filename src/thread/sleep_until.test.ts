import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";

import { sleep_until } from "./sleep_until";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

void test("resolves at the given time, and a past one on the next timer", async () => {
  const log: string[] = [];
  void sleep_until(new Date(Date.now() + 50)).then(() => log.push("future"));
  void sleep_until(new Date(0)).then(() => log.push("past"));

  await vi.advanceTimersByTimeAsync(0);
  assert.deepEqual(log, ["past"]);
  await vi.advanceTimersByTimeAsync(49);
  assert.deepEqual(log, ["past"]);
  await vi.advanceTimersByTimeAsync(1);
  assert.deepEqual(log, ["past", "future"]);
});

void test("waits for the given time when the system clock is set back", async () => {
  let done: boolean = false;
  void sleep_until(new Date(Date.now() + 50)).then(() => {
    done = true;
  });
  vi.setSystemTime(Date.now() - 1_000);
  await vi.advanceTimersByTimeAsync(1_049);
  assert.equal(done, false);
  await vi.advanceTimersByTimeAsync(1);
  assert.equal(done, true);
});
