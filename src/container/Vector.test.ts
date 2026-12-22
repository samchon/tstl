import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { NativeArrayIterator } from "../internal/iterator/disposable/NativeArrayIterator";
import { SeededRandom } from "../internal/test/SeededRandom";
import { ThrowingIterator } from "../internal/test/ThrowingIterator";
import { exercise_linear_container } from "../internal/test/exercise_linear_container";
import { Vector } from "./Vector";

void test("matches an array model through random edits", () => {
  exercise_linear_container({
    create: () => new Vector<number | undefined>(),
    stable: false,
    sample: (random: SeededRandom) => random.integer(0, 99),
    fill: undefined,
    seed: 1,
    steps: 600,
  });
});

void test("copies a source array unless asked to adopt it", () => {
  const source: number[] = [1, 2, 3];
  const copied: Vector<number> = new Vector(source);
  const adopted: Vector<number> = Vector.wrap(source);
  source.push(4);
  assert.deepEqual(copied.toJSON(), [1, 2, 3]);
  assert.equal(adopted.data(), source);

  const cloned: Vector<number> = new Vector(adopted);
  adopted.push_back(5);
  assert.deepEqual(cloned.toJSON(), [1, 2, 3, 4]);
  assert.deepEqual(new Vector(2, 7).toJSON(), [7, 7]);
  assert.deepEqual(
    new Vector(cloned.begin().next(), cloned.end()).toJSON(),
    [2, 3, 4],
  );
});

void test("stores the array itself when the second argument is true", () => {
  const source: number[] = [1, 2];
  const adopted: Vector<number> = new Vector(source, true);
  source.push(3);
  assert.equal(adopted.data(), source);
});

void test("takes an array of another realm", () => {
  const foreign: number[] = runInNewContext("[1, 2, 3]");
  assert.equal(foreign instanceof Array, false);

  const copied: Vector<number> = new Vector(foreign);
  copied.push_back(4);
  // THE COPY IS A slice() OF THE ARRAY, SO IT KEEPS THE OTHER REALM
  assert.deepEqual([...copied], [1, 2, 3, 4]);
  assert.equal(foreign.length, 3);

  const adopted: Vector<number> = new Vector(foreign, true);
  assert.equal(adopted.data(), foreign);
  assert.equal(Vector.wrap(foreign).data(), foreign);
});

void test("grows by resize() with holes", () => {
  const vector: Vector<number> = new Vector([1]);
  vector.resize(3);
  assert.equal(vector.size(), 3);
  assert.equal(vector.back(), undefined);
  assert.deepEqual(Object.keys(vector.data()), ["0"]);

  let calls: number = 0;
  vector.data().forEach(() => ++calls);
  assert.equal(calls, 1);
  assert.equal(1 in vector.toJSON(), false);
});

void test("throws a native RangeError for a negative or fractional resize()", () => {
  const vector: Vector<number> = new Vector([1, 2]);
  assert.throws(() => vector.resize(2.5), RangeError);
  assert.throws(() => vector.resize(-1), RangeError);
  assert.deepEqual(vector.toJSON(), [1, 2]);
});

void test("inserts before a long tail, and keeps every element when the range throws", () => {
  // A TAIL OF 200,000 ELEMENTS OUTNUMBERS THE CALL ARGUMENTS V8 ACCEPTS
  const vector: Vector<number> = new Vector(
    Array.from({ length: 200_000 }, (_, i: number) => i),
  );
  vector.insert(vector.nth(1), -1);
  assert.equal(vector.size(), 200_001);
  assert.deepEqual(
    [vector.at(0), vector.at(1), vector.at(2), vector.back()],
    [0, -1, 1, 199_999],
  );

  const short: Vector<number> = new Vector([10, 20, 30]);
  assert.throws(
    () =>
      short.insert(
        short.nth(1),
        new ThrowingIterator(0, 2),
        new ThrowingIterator(4, 2),
      ),
    { message: "read" },
  );
  assert.deepEqual(short.toJSON(), [10, 20, 30]);
});

void test("swaps contents while iterators stay with their container", () => {
  const x: Vector<number> = new Vector([1, 2]);
  const y: Vector<number> = new Vector([3]);
  x.swap(y);
  assert.deepEqual(x.toJSON(), [3]);
  assert.deepEqual(y.toJSON(), [1, 2]);
  assert.equal(x.begin().source(), x);
  assert.equal(y.rbegin().source(), y);
  assert.equal(y.end().prev().value, 2);
});

void test("inserts ranges on both sides of the call-argument limit in place", () => {
  for (const count of [32_768, 32_769]) {
    const storage: number[] = [-1, -2, -3];
    const vector: Vector<number> = new Vector(storage, true);
    const items: number[] = Array.from({ length: count }, (_, i) => i);
    const it: Vector.Iterator<number> = vector.insert(
      vector.nth(1),
      new NativeArrayIterator(items, 0),
      new NativeArrayIterator(items, count),
    );
    assert.equal(it.index(), 1);
    assert.deepEqual(storage, [-1, ...items, -2, -3]);

    // ERASURES KEEP THE SAME NATIVE ARRAY TOO
    vector.erase(vector.nth(1), vector.nth(count + 1));
    assert.deepEqual(storage, [-1, -2, -3]);
    vector.erase(vector.nth(1), vector.end());
    assert.deepEqual(storage, [-1]);
    vector.clear();
    assert.deepEqual(storage, []);
    assert.equal(vector.data(), storage);
  }
});
