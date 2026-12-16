import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { InvalidArgument } from "../exception/InvalidArgument";
import { SeededRandom } from "../internal/test/SeededRandom";
import { exercise_linear_container } from "../internal/test/exercise_linear_container";
import { Deque } from "./Deque";

void test("matches an array model across row and capacity thresholds", () => {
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

void test("rebuilds reserve() to a rounded capacity of size() or more", () => {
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

void test("leaves a deque built from one non-array argument without rows", () => {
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
});

void test("copies elements from arrays, deques and repeated values", () => {
  const source: Deque<number> = new Deque([1, 2, 3]);
  const copy: Deque<number> = new Deque(source);
  source.push_back(4);
  assert.deepEqual(copy.toJSON(), [1, 2, 3]);
  assert.deepEqual(new Deque(3, 7).toJSON(), [7, 7, 7]);
});

void test("swaps contents spanning several rows, and keeps both usable", () => {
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
