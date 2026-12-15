import assert from "node:assert/strict";
import { test } from "vitest";

import { SeededRandom } from "../internal/test/SeededRandom";
import { exercise_linear_container } from "../internal/test/exercise_linear_container";
import { Vector } from "./Vector";

void test("matches an array model through random edits", () => {
  exercise_linear_container({
    container: new Vector<number | undefined>(),
    sample: (random: SeededRandom) => random.integer(0, 99),
    fill: undefined,
    deque: false,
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
