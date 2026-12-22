import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test, vi } from "vitest";

import { InvalidArgument } from "../exception/InvalidArgument";
import { SeededRandom } from "../internal/test/SeededRandom";
import { ThrowingIterator } from "../internal/test/ThrowingIterator";
import { exercise_linear_container } from "../internal/test/exercise_linear_container";
import { Deque } from "./Deque";

void test("matches an array model across block and capacity thresholds", () => {
  for (const seed of [1, 2, 3])
    exercise_linear_container({
      container: new Deque<number | undefined>(),
      sample: (random: SeededRandom) => random.integer(0, 99),
      fill: undefined,
      seed,
      steps: 1_200,
    });
});

void test("resizes to zero and reserves without changing contents", () => {
  const deque: Deque<number> = new Deque([1, 2, 3]);
  deque.resize(0);
  assert.equal(deque.size(), 0);

  deque.push(...new Array<number>(100).fill(0).map((_, i) => i));
  deque.reserve(500);
  assert.equal(deque.capacity(), 500);
  deque.reserve(10);
  assert.equal(deque.capacity(), 500);
  deque.shrink_to_fit();
  assert.equal(deque.capacity(), 100);
  assert.deepEqual(
    deque.toJSON(),
    new Array<number>(100).fill(0).map((_, i) => i),
  );
});

void test("rounds resize() counts down and rejects a nonzero one below 1", () => {
  const deque: Deque<number> = new Deque([1, 2, 3, 4]);
  deque.resize(2.7);
  assert.deepEqual(deque.toJSON(), [1, 2]);
  assert.throws(() => deque.resize(-1), {
    name: "InvalidArgument",
    message: "Error on Deque.resize(): n must be positive integer -> (n = -1)",
  });
  assert.throws(() => deque.resize(0.5), /\(n = 0\)/);
  assert.deepEqual(deque.toJSON(), [1, 2]);
});

void test("sets a rounded capacity of size() or more by reserve()", () => {
  const deque: Deque<number> = new Deque([1, 2, 3]);
  deque.reserve(50.5);
  assert.equal(deque.capacity(), 50);

  // A CAPACITY BETWEEN size() AND capacity() REDUCES IT
  deque.reserve(10);
  assert.equal(deque.capacity(), 10);

  // BELOW size(), THE CAPACITY STAYS
  deque.reserve(0);
  deque.reserve(2.7);
  assert.equal(deque.capacity(), 10);

  // size() ITSELF SHRINKS IT TO FIT
  deque.reserve(3);
  assert.equal(deque.capacity(), 3);

  assert.throws(() => deque.reserve(-5), {
    name: "InvalidArgument",
    message: "Error on Deque.reserve(): n must be positive integer -> (n = -5)",
  });
  assert.throws(() => deque.reserve(0.5), InvalidArgument);
  assert.deepEqual(deque.toJSON(), [1, 2, 3]);
  assert.ok(Object.getOwnPropertyNames(Deque).includes("_Emend"));
});

void test("leaves a deque built from one non-array argument without storage", () => {
  const deque: Deque<number> = new Deque(5 as never);
  assert.equal(deque.size(), undefined);
  assert.throws(() => deque.push_back(1), TypeError);
});

void test("takes an array of another realm", () => {
  const foreign: number[] = runInNewContext("[1, 2, 3]");
  assert.equal(foreign instanceof Array, false);

  const deque: Deque<number> = new Deque(foreign);
  deque.push_back(4);
  assert.deepEqual(deque.toJSON(), [1, 2, 3, 4]);
});

void test("keeps a for-of pass consistent when the ends grow", () => {
  const deque: Deque<number> = new Deque([1, 2, 3, 4]);
  const front: IterableIterator<number> = deque[Symbol.iterator]();
  assert.equal(front.next().value, 1);
  deque.push_front(0);
  assert.deepEqual([...front], [2, 3, 4]);

  const single: Deque<number> = new Deque([1]);
  const back: IterableIterator<number> = single[Symbol.iterator]();
  assert.equal(back.next().value, 1);
  single.push_back(2);
  assert.equal(back.next().done, true);

  // ACROSS MANY NEW BLOCKS AT BOTH ENDS
  const both: Deque<number> = new Deque([0, 1, 2]);
  const pass: IterableIterator<number> = both[Symbol.iterator]();
  assert.equal(pass.next().value, 0);
  for (let i: number = 1; i <= 1_000; ++i) {
    both.push_front(-i);
    both.push_back(i + 2);
  }
  both.shrink_to_fit();
  assert.deepEqual(
    [...pass],
    Array.from({ length: 1_002 }, (_, i: number) => i + 1),
  );
});

void test("skips the elements popped from the front during a for-of pass", () => {
  const deque: Deque<number> = new Deque(
    Array.from({ length: 100 }, (_, i: number) => i),
  );
  const pass: IterableIterator<number> = deque[Symbol.iterator]();
  for (let i: number = 0; i < 3; ++i) deque.pop_front();
  assert.equal(pass.next().value, 3);

  // THE PASS GOES ON WHEN THE DEQUE FREES THE BLOCKS BEHIND IT
  const rest: number[] = [];
  for (const value of pass) {
    rest.push(value);
    deque.pop_front();
  }
  assert.deepEqual(
    rest,
    Array.from({ length: 96 }, (_, i: number) => i + 4),
  );
  assert.equal(deque.size(), 1);
});

void test("moves a constant number of elements per insertion or erasure at the front", () => {
  // EACH OF THESE METHODS VISITS UP TO THE WHOLE ARRAY
  let visits: number = 0;
  const spies = (["shift", "unshift", "splice", "slice"] as const).map(
    (method) => {
      const original = Array.prototype[method] as (
        ...args: unknown[]
      ) => unknown;
      return vi
        .spyOn(Array.prototype, method)
        .mockImplementation(function (
          this: unknown[],
          ...args: unknown[]
        ): never {
          visits += this.length;
          return original.apply(this, args) as never;
        });
    },
  );
  const count: number = 2_000;
  try {
    const deque: Deque<number> = new Deque();
    for (let i: number = 0; i < count; ++i) deque.push_front(i);
    for (let i: number = 0; i < count - 1; ++i) deque.pop_front();
    assert.deepEqual(deque.toJSON(), [0]);

    // ALTERNATING ENDS MOVE NO MORE
    for (let i: number = 1; i < count; ++i) deque.push_back(i);
    for (let i: number = 0; i < count; ++i) {
      deque.push_front(-i);
      deque.pop_front();
      deque.pop_front();
      deque.push_back(i);
    }
    assert.equal(deque.size(), count);
    assert.equal(deque.front(), 0);
  } finally {
    for (const spy of spies) spy.mockRestore();
  }
  assert.ok(visits <= 10 * count, String(visits));
});

void test("copies elements from arrays, deques and repeated values", () => {
  const source: Deque<number> = new Deque([1, 2, 3]);
  const copy: Deque<number> = new Deque(source);
  source.push_back(4);
  assert.deepEqual(copy.toJSON(), [1, 2, 3]);
  assert.deepEqual(new Deque(3, 7).toJSON(), [7, 7, 7]);
});

void test("leaves the deque unchanged when an inserted range throws", () => {
  const deque: Deque<number> = new Deque([10, 20, 30, 40]);
  for (const pos of [deque.nth(1), deque.end()])
    assert.throws(
      () =>
        deque.insert(pos, new ThrowingIterator(0, 2), new ThrowingIterator(4, 2)),
      { message: "read" },
    );
  assert.deepEqual([deque.size(), deque.toJSON()], [4, [10, 20, 30, 40]]);
});

void test("erases and inserts more elements than the call-argument limit", () => {
  const deque: Deque<number> = new Deque(
    Array.from({ length: 700_000 }, (_, i: number) => i),
  );
  deque.reserve(Deque.ROW_SIZE * 400_000);

  deque.erase(deque.nth(1), deque.nth(400_001));
  assert.equal(deque.size(), 300_000);
  assert.deepEqual(
    [deque.at(0), deque.at(1), deque.back()],
    [0, 400_001, 699_999],
  );

  // BESIDE EITHER END
  for (const index of [1, 699_999]) {
    deque.insert(deque.nth(index), 400_000, -1);
    assert.deepEqual(
      [deque.at(index - 1), deque.at(index), deque.at(index + 400_000)],
      index === 1 ? [0, -1, 400_001] : [699_998, -1, 699_999],
    );
  }
});

void test("swaps contents of different sizes, and keeps both usable", () => {
  const large: number[] = new Array<number>(300).fill(0).map((_, i) => i);
  const x: Deque<number> = new Deque(large);
  const y: Deque<number> = new Deque([-1]);
  x.swap(y);
  assert.deepEqual([x.toJSON(), y.toJSON()], [[-1], large]);

  x.push_front(-2);
  y.insert(y.nth(150), -3);
  y.erase(y.begin(), y.nth(100));
  assert.deepEqual(x.toJSON(), [-2, -1]);
  assert.deepEqual(y.toJSON(), [
    ...large.slice(100, 150),
    -3,
    ...large.slice(150),
  ]);
  assert.equal(y.size(), 201);
});
