import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";

import { ConditionVariable } from "./ConditionVariable";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

void test("wakes the first waiter by notify_one and the rest by notify_all", async () => {
  const cv: ConditionVariable = new ConditionVariable();
  const awakened: number[] = [];
  const waiters: Promise<void>[] = [1, 2, 3].map((id) =>
    cv.wait().then(() => {
      awakened.push(id);
    }),
  );
  const timed: Promise<boolean> = cv.wait_for(50);

  await cv.notify_one();
  await waiters[0];
  assert.deepEqual(awakened, [1]);
  await cv.notify_all();
  await Promise.all(waiters);
  assert.deepEqual(awakened, [1, 2, 3]);
  assert.equal(await timed, true);

  await cv.notify_one();
  await cv.notify_all();
  const next: Promise<boolean> = cv.wait_until(new Date(Date.now() + 50));
  await cv.notify_one();
  assert.equal(await next, true);
});

void test("times a waiter out and drops it from the queue", async () => {
  const cv: ConditionVariable = new ConditionVariable();
  const expired: Promise<boolean> = cv.wait_for(50);
  let notified: boolean = false;
  const next: Promise<void> = cv.wait().then(() => {
    notified = true;
  });

  await vi.advanceTimersByTimeAsync(50);
  assert.equal(await expired, false);
  await cv.notify_one();
  await next;
  assert.equal(notified, true);
});

void test("waits until the predicate holds, checking it before waiting", async () => {
  const cv: ConditionVariable = new ConditionVariable();
  let ready: boolean = true;
  await cv.wait(() => ready);

  ready = false;
  let passed: boolean = false;
  const waiting: Promise<void> = cv
    .wait(async () => ready)
    .then(() => {
      passed = true;
    });
  await cv.notify_all();
  await vi.advanceTimersByTimeAsync(0);
  assert.equal(passed, false);

  ready = true;
  await cv.notify_all();
  await waiting;
});

void test("returns the predicate once more when a timed predicate wait expires", async () => {
  const cv: ConditionVariable = new ConditionVariable();
  let ready: boolean = false;
  let checks: number = 0;
  const predicate = (): boolean => {
    ++checks;
    return ready;
  };

  const expired: Promise<boolean> = cv.wait_for(50, predicate);
  await vi.advanceTimersByTimeAsync(50);
  assert.equal(await expired, false);
  assert.equal(checks, 2);

  const late: Promise<boolean> = cv.wait_until(
    new Date(Date.now() + 50),
    predicate,
  );
  ready = true;
  await vi.advanceTimersByTimeAsync(50);
  assert.equal(await late, true);

  assert.equal(await cv.wait_for(50, predicate), true);
  assert.equal(checks, 5);
});
