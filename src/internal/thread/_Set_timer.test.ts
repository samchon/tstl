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
  const cancel: () => void = _Set_timer(
    Date.now() + 2 ** 32,
    () => Date.now(),
    () => {
      called = true;
    },
  );
  await vi.advanceTimersByTimeAsync(2 ** 31);
  assert.equal(vi.getTimerCount(), 1);

  cancel();
  assert.equal(vi.getTimerCount(), 0);
  await vi.advanceTimersByTimeAsync(2 ** 32);
  assert.equal(called, false);
});

void test("waits on when a timer fires before the clock reaches the deadline", async () => {
  let time: number = 0;
  let calls: number = 0;
  _Set_timer(
    9.5,
    () => time,
    () => {
      ++calls;
    },
  );

  time = 9;
  await vi.advanceTimersByTimeAsync(10);
  assert.equal(calls, 0);
  time = 10;
  await vi.advanceTimersByTimeAsync(1);
  assert.equal(calls, 1);
  assert.equal(vi.getTimerCount(), 0);
});

void test("calls on the next timer turn for a deadline that is past or NaN", async () => {
  const log: number[] = [];
  for (const deadline of [-1, 0, NaN])
    _Set_timer(
      deadline,
      () => 0,
      () => {
        log.push(deadline);
      },
    );
  await Promise.resolve();
  assert.deepEqual(log, []);
  await vi.advanceTimersByTimeAsync(1);
  assert.deepEqual(log, [-1, 0, NaN]);
});

void test("starts no timer for an infinite deadline", () => {
  const cancel: () => void = _Set_timer(
    Infinity,
    () => 0,
    () => assert.fail("an infinite deadline never comes"),
  );
  assert.equal(vi.getTimerCount(), 0);
  cancel();
});
