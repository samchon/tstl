import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";

import { Latch } from "./Latch";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

void test("releases its waiters once the count reaches zero, and stays open", async () => {
  const latch: Latch = new Latch(3);
  let released: number = 0;
  const waiters: Promise<number>[] = [
    latch.wait().then(() => ++released),
    latch.arrive_and_wait().then(() => ++released),
  ];
  await vi.advanceTimersByTimeAsync(0);
  assert.equal(released, 0);
  assert.equal(await latch.try_wait(), false);

  await latch.count_down(2);
  await Promise.all(waiters);
  assert.equal(released, 2);
  assert.equal(await latch.try_wait(), true);
  await latch.wait();
  assert.equal(await latch.wait_for(0), true);
  assert.equal(await latch.wait_until(new Date(0)), true);
});

void test("lets a timed waiter expire before the count reaches zero", async () => {
  const latch: Latch = new Latch(1);
  const expired: Promise<boolean> = latch.wait_for(50);
  const deadline: Date = new Date(Date.now() + 100);
  const granted: Promise<boolean> = latch.wait_until(deadline);
  await vi.advanceTimersByTimeAsync(50);
  assert.equal(await expired, false);
  await latch.count_down();
  assert.equal(await granted, true);
  assert.equal(vi.getTimerCount(), 0);
});
