import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";

import { VariadicTimedSingleton } from "./VariadicTimedSingleton";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

void test("expires each tuple of arguments on its own clock", () => {
  let calls: number = 0;
  const singleton: VariadicTimedSingleton<number, [number]> =
    new VariadicTimedSingleton(100, (x: number) => x * 100 + ++calls);
  assert.equal(singleton.get(1), 101);
  vi.advanceTimersByTime(50);
  assert.equal(singleton.get(2), 202);
  vi.advanceTimersByTime(50);
  assert.equal(singleton.get(1), 103);
  assert.equal(singleton.get(2), 202);
});

void test("groups tuples by the supplied hasher and predicate", () => {
  let calls: number = 0;
  const singleton: VariadicTimedSingleton<number, [number]> =
    new VariadicTimedSingleton<number, [number]>(
      100,
      () => ++calls,
      ([x]) => Math.floor(x),
      ([x], [y]) => Math.floor(x) === Math.floor(y),
    );
  assert.equal(singleton.get(1.2), 1);
  assert.equal(singleton.get(1.8), 1);
  assert.equal(singleton.get(2.5), 2);
});

void test("retries a tuple whose factory threw", () => {
  let calls: number = 0;
  const singleton: VariadicTimedSingleton<number, [number]> =
    new VariadicTimedSingleton(100, (x: number) => {
      if (++calls === 1) throw new Error("factory");
      return x;
    });
  assert.throws(() => singleton.get(4), { message: "factory" });
  assert.equal(singleton.get(4), 4);
});

void test("removes the expired argument lists once they fill the buckets", () => {
  // ONE BUCKET FOR EVERY LIST, SO A MISSED LOOKUP COMPARES EVERY STORED LIST
  const compared: Set<number> = new Set();
  let calls: number = 0;
  const singleton: VariadicTimedSingleton<number, [number]> =
    new VariadicTimedSingleton<number, [number]>(
      100,
      () => ++calls,
      () => 0,
      ([x], [y]) => {
        compared.add(x).add(y);
        return x === y;
      },
    );

  // 10 LISTS FILL THE 10 INITIAL BUCKETS; 0 TO 4 EXPIRE FIRST
  for (let x: number = 0; x < 5; ++x) singleton.get(x);
  vi.advanceTimersByTime(50);
  for (let x: number = 5; x < 10; ++x) singleton.get(x);
  vi.advanceTimersByTime(60);
  singleton.get(10);

  compared.clear();
  singleton.get(11);
  compared.delete(11);
  assert.deepEqual([...compared].sort((x, y) => x - y), [5, 6, 7, 8, 9, 10]);
  assert.equal(singleton.get(5), 6);
});

void test("returns the previous value to a factory that calls get()", () => {
  const singleton: VariadicTimedSingleton<unknown[], [number]> =
    new VariadicTimedSingleton(100, (x: number): unknown[] => [
      x,
      singleton.get(x),
    ]);
  assert.deepEqual(singleton.get(1), [1, null]);
});
