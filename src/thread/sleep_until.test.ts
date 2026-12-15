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
