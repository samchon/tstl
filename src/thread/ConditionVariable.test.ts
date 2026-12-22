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

void test("leaves no timer behind a timed waiter that was notified", async () => {
  const cv: ConditionVariable = new ConditionVariable();
  const waiters: Promise<boolean>[] = [
    cv.wait_for(1_000),
    cv.wait_for(1_000),
    cv.wait_until(new Date(Date.now() + 1_000)),
  ];
  assert.equal(vi.getTimerCount(), 3);
  await cv.notify_one();
  assert.equal(vi.getTimerCount(), 2);
  await cv.notify_all();
  assert.equal(vi.getTimerCount(), 0);
  assert.deepEqual(await Promise.all(waiters), [true, true, true]);
});

void test("times a waiter out at its deadline and drops it from the queue", async () => {
  const cv: ConditionVariable = new ConditionVariable();
  let expired: boolean | undefined;
  void cv.wait_for(50).then((value) => {
    expired = value;
  });
  let notified: boolean = false;
  const next: Promise<void> = cv.wait().then(() => {
    notified = true;
  });

  await vi.advanceTimersByTimeAsync(49);
  assert.equal(expired, undefined);
  await vi.advanceTimersByTimeAsync(1);
  assert.equal(expired, false);
  await cv.notify_one();
  await next;
  assert.equal(notified, true);
});

void test("ignores the deadline of a waiter that was already notified", async () => {
  const cv: ConditionVariable = new ConditionVariable();
  const timed: Promise<boolean> = cv.wait_for(50);
  await cv.notify_one();
  assert.equal(await timed, true);

  let notified: boolean = false;
  const next: Promise<void> = cv.wait().then(() => {
    notified = true;
  });
  await vi.advanceTimersByTimeAsync(50);
  assert.equal(notified, false);
  await cv.notify_one();
  await next;
  assert.equal(notified, true);
});

void test("keeps a timed wait going while a notification finds the predicate false", async () => {
  const cv: ConditionVariable = new ConditionVariable();
  let ready: boolean = false;
  let checks: number = 0;
  let result: boolean | undefined;
  void cv
    .wait_for(50, () => (++checks, ready))
    .then((value) => {
      result = value;
    });

  await vi.advanceTimersByTimeAsync(0);
  await cv.notify_all();
  await vi.advanceTimersByTimeAsync(10);
  assert.deepEqual([checks, result], [2, undefined]);
  ready = true;
  await cv.notify_all();
  await vi.advanceTimersByTimeAsync(0);
  assert.deepEqual([checks, result], [3, true]);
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
