import assert from "node:assert/strict";
import { test } from "vitest";

import { Atomic } from "../internal/test/Atomic";
import { Card } from "../internal/test/Card";
import { less_equal } from "./less_equal";

void test("holds when the first is less than or equal to the second", () => {
  assert.equal(less_equal(1, 2), true);
  assert.equal(less_equal(2, 1), false);
  assert.equal(less_equal(new Atomic(1), new Atomic(1)), true);
});

void test("agrees with `<=` on every pair of primitives, NaN included", () => {
  const values: number[] = [NaN, -Infinity, -1, -0, 0, 1, Infinity];
  for (const x of values)
    for (const y of values)
      assert.equal(less_equal(x, y), x <= y, `${x}, ${y}`);
  for (const x of ["", "a", "ab", "b"])
    for (const y of ["", "a", "ab", "b"])
      assert.equal(less_equal(x, y), x <= y, `${x}, ${y}`);
  assert.equal(less_equal(new Date(NaN), new Date(0)), false);
  assert.equal(less_equal(new Date(1), new Date(1)), true);
});

void test("takes distinct objects that less() finds equivalent as such", () => {
  // EQUIVALENT BY RANK, BUT NOT EQUAL
  const x: Card = new Card(3, "heart");
  const y: Card = new Card(3, "spade");
  assert.equal(less_equal(x, y), true);
  assert.equal(less_equal(y, x), true);
  assert.equal(less_equal(x, new Card(4, "heart")), true);
  assert.equal(less_equal(new Card(4, "heart"), x), false);
});
