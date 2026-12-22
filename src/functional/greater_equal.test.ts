import assert from "node:assert/strict";
import { test } from "vitest";

import { Atomic } from "../internal/test/Atomic";
import { Card } from "../internal/test/Card";
import { greater_equal } from "./greater_equal";

void test("holds when the first is greater than or equal to the second", () => {
  assert.equal(greater_equal(2, 1), true);
  assert.equal(greater_equal(1, 2), false);
  assert.equal(greater_equal(new Atomic(1), new Atomic(1)), true);
});

void test("agrees with `>=` on every pair of primitives, NaN included", () => {
  const values: number[] = [NaN, -Infinity, -1, -0, 0, 1, Infinity];
  for (const x of values)
    for (const y of values)
      assert.equal(greater_equal(x, y), x >= y, `${x}, ${y}`);
  for (const x of ["", "a", "ab", "b"])
    for (const y of ["", "a", "ab", "b"])
      assert.equal(greater_equal(x, y), x >= y, `${x}, ${y}`);
  assert.equal(greater_equal(new Date(NaN), new Date(0)), false);
  assert.equal(greater_equal(new Date(1), new Date(1)), true);
});

void test("takes distinct objects that less() finds equivalent as such", () => {
  // EQUIVALENT BY RANK, BUT NOT EQUAL
  const x: Card = new Card(3, "heart");
  const y: Card = new Card(3, "spade");
  assert.equal(greater_equal(x, y), true);
  assert.equal(greater_equal(y, x), true);
  assert.equal(greater_equal(x, new Card(4, "heart")), false);
  assert.equal(greater_equal(new Card(4, "heart"), x), true);
});
