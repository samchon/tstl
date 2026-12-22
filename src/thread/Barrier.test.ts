import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";

import { Barrier } from "./Barrier";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

void test("completes each phase on its last arrival and starts the next", async () => {
  const barrier: Barrier = new Barrier(3);
  let released: number = 0;
  const first: Promise<number> = barrier
    .arrive_and_wait()
    .then(() => ++released);
  const observer: Promise<boolean> = barrier.wait_for(50);
  await barrier.arrive();
  await vi.advanceTimersByTimeAsync(0);
  assert.equal(released, 0);

  await barrier.arrive_and_drop();
  await first;
  assert.equal(released, 1);
  assert.equal(await observer, true);
  assert.equal(vi.getTimerCount(), 0);

  // THE DROPPED ARRIVAL LEAVES TWO PER PHASE
  for (let phase: number = 1; phase <= 2; ++phase) {
    const waiters: Promise<number>[] = [
      barrier.arrive_and_wait().then(() => ++released),
      barrier.arrive_and_wait().then(() => ++released),
    ];
    await Promise.all(waiters);
    assert.equal(released, 1 + 2 * phase);
  }
});

void test("counts several arrivals at once and lets waiters time out", async () => {
  const barrier: Barrier = new Barrier(3);
  const expired: Promise<boolean> = barrier.wait_until(
    new Date(Date.now() + 50),
  );
  await vi.advanceTimersByTimeAsync(50);
  assert.equal(await expired, false);

  let released: boolean = false;
  const waiter: Promise<void> = barrier.wait().then(() => {
    released = true;
  });
  await barrier.arrive(2);
  await vi.advanceTimersByTimeAsync(0);
  assert.equal(released, false);
  await barrier.arrive();
  await waiter;
});
