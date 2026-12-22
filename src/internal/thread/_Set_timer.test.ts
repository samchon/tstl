import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";

import { _Set_timer } from "./_Set_timer";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

void test("clears whichever timer of a long wait is pending", async () => {
  let called: boolean = false;
  const cancel: () => void = _Set_timer(2 ** 32, () => {
    called = true;
  });
  await vi.advanceTimersByTimeAsync(2 ** 31);
  assert.equal(vi.getTimerCount(), 1);

  cancel();
  assert.equal(vi.getTimerCount(), 0);
  await vi.advanceTimersByTimeAsync(2 ** 32);
  assert.equal(called, false);
});
