import assert from "node:assert/strict";
import { test } from "vitest";

import { TreeSet } from "../container/TreeSet";
import { Atomic } from "../internal/test/Atomic";
import { Card } from "../internal/test/Card";
import { greater } from "./greater";

void test("holds only when the first is greater than the second", () => {
  assert.equal(greater(2, 1), true);
  assert.equal(greater(1, 2), false);
  assert.equal(greater(new Atomic(1), new Atomic(1)), false);
});

void test("agrees with `>` on every pair of primitives, NaN included", () => {
  const values: number[] = [NaN, -Infinity, -1, -0, 0, 1, Infinity];
  for (const x of values)
    for (const y of values)
      assert.equal(greater(x, y), x > y, `${x}, ${y}`);
  for (const x of ["", "a", "ab", "b"])
    for (const y of ["", "a", "ab", "b"])
      assert.equal(greater(x, y), x > y, `${x}, ${y}`);
  assert.equal(greater(new Date(NaN), new Date(0)), false);
  assert.equal(greater(new Date(1), new Date(1)), false);
});

void test("takes distinct objects that less() finds equivalent as such", () => {
  // EQUIVALENT BY RANK, BUT NOT EQUAL
  const x: Card = new Card(3, "heart");
  const y: Card = new Card(3, "spade");
  assert.equal(greater(x, y), false);
  assert.equal(greater(y, x), false);
  assert.equal(greater(x, new Card(4, "heart")), false);
  assert.equal(greater(new Card(4, "heart"), x), true);
});

void test("orders a set in reverse, keeping one of equivalent keys", () => {
  const keys: Card[] = [3, 1, 2].map((rank) => new Card(rank, "heart"));
  const set: TreeSet<Card> = new TreeSet(keys, greater);
  set.insert(new Card(3, "spade"));
  assert.deepEqual(
    [...set].map((card) => card.rank),
    [3, 2, 1],
  );
});
