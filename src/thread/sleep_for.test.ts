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
