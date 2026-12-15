import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";

import { TimedSingleton } from "./TimedSingleton";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

void test("keeps the value for the interval, then rebuilds it from the new arguments", () => {
  let calls: number = 0;
  const singleton: TimedSingleton<number, [number]> = new TimedSingleton(
    100,
    (x: number) => {
      ++calls;
      return x;
    },
  );
  assert.equal(singleton.get(1), 1);
  vi.advanceTimersByTime(99);
  assert.equal(singleton.get(2), 1);
  vi.advanceTimersByTime(1);
  assert.equal(singleton.get(3), 3);
  assert.equal(calls, 2);
});

void test("retries a factory that threw instead of caching nothing", () => {
  let calls: number = 0;
  const singleton: TimedSingleton<number> = new TimedSingleton(100, () => {
    if (++calls === 1) throw new Error("factory");
    return calls;
  });
  assert.throws(() => singleton.get(), { message: "factory" });
  assert.equal(singleton.get(), 2);
  assert.equal(singleton.get(), 2);
});
