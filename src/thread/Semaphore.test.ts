import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";

import { InvalidArgument } from "../exception/InvalidArgument";
import { OutOfRange } from "../exception/OutOfRange";
import { Semaphore } from "./Semaphore";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

void test("admits up to max holders and hands released permits to waiters in order", async () => {
  const semaphore: Semaphore<2> = new Semaphore(2);
  await semaphore.acquire();
  assert.equal(await semaphore.try_acquire(), true);
  assert.equal(await semaphore.try_acquire(), false);
  // THE LIMIT, NOT THE PERMITS LEFT
  assert.equal(semaphore.max(), 2);

  const log: string[] = [];
  for (const id of ["a", "b", "c"])
    void semaphore.acquire().then(() => log.push(id));
  await semaphore.release(2);
  await vi.advanceTimersByTimeAsync(0);
  assert.deepEqual(log, ["a", "b"]);

  await semaphore.release();
  await vi.advanceTimersByTimeAsync(0);
  assert.deepEqual(log, ["a", "b", "c"]);
  await semaphore.release(2);
  assert.equal(await semaphore.try_acquire(), true);
  await assert.rejects(semaphore.release(2), OutOfRange);
});

void test("leaves no timer behind a timed acquisition that was granted", async () => {
  const semaphore: Semaphore = new Semaphore(1);
  await semaphore.acquire();
  const granted: Promise<boolean> = semaphore.try_acquire_for(1_000);
  assert.equal(vi.getTimerCount(), 1);
  await semaphore.release();
  assert.equal(await granted, true);
  assert.equal(vi.getTimerCount(), 0);
});

void test("returns the unused part of a release to the free permits", async () => {
  const semaphore: Semaphore = new Semaphore(3);
  for (let i: number = 0; i < 3; ++i) await semaphore.acquire();
  const waiter: Promise<void> = semaphore.acquire();
  await semaphore.release(3);
  await waiter;
  assert.equal(await semaphore.try_acquire(), true);
  assert.equal(await semaphore.try_acquire(), true);
  assert.equal(await semaphore.try_acquire(), false);
});

void test("gives up a timed acquisition at its deadline", async () => {
  const semaphore: Semaphore = new Semaphore(1);
  assert.equal(await semaphore.try_acquire_for(0), true);
  const expired: Promise<boolean> = semaphore.try_acquire_for(50);
  const granted: Promise<boolean> = semaphore.try_acquire_until(
    new Date(Date.now() + 100),
  );

  await vi.advanceTimersByTimeAsync(50);
  assert.equal(await expired, false);
  await semaphore.release();
  assert.equal(await granted, true);
  await vi.advanceTimersByTimeAsync(100);
  assert.equal(await semaphore.try_acquire(), false);
});

void test("rejects a release count outside the held permits", async () => {
  const semaphore: Semaphore = new Semaphore(2);
  await semaphore.acquire();
  await assert.rejects(semaphore.release(0), {
    name: InvalidArgument.name,
    message:
      "Error on std.Semaphore.release(): parametric n is less than 1 -> (n = 0).",
  });
  await assert.rejects(semaphore.release(3), {
    name: OutOfRange.name,
    message:
      "Error on std.Semaphore.release(): parametric n is greater than max -> (n = 3, max = 2).",
  });
  await assert.rejects(semaphore.release(2), {
    name: OutOfRange.name,
    message:
      "Error on std.Semaphore.release(): parametric n is greater than acquiring -> (n = 2, acquiring = 1).",
  });
});

void test("adapts one permit per lock to the timed lockable interface", async () => {
  const semaphore: Semaphore = new Semaphore(1);
  const lockable = Semaphore.get_lockable(semaphore);
  await lockable.lock();
  assert.equal(await lockable.try_lock(), false);
  const expired: Promise<boolean> = lockable.try_lock_for(50);
  const granted: Promise<boolean> = lockable.try_lock_until(
    new Date(Date.now() + 100),
  );
  await vi.advanceTimersByTimeAsync(50);
  assert.equal(await expired, false);
  await lockable.unlock();
  assert.equal(await granted, true);
  await lockable.unlock();
  assert.equal(await semaphore.try_acquire(), true);
});

void test("keeps the private cancellation on its prototype", () => {
  assert.ok(Object.getOwnPropertyNames(Semaphore.prototype).includes("_Cancel"));
});
