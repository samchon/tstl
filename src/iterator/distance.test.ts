import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { List } from "../container/List";
import { Vector } from "../container/Vector";
import { distance } from "./distance";

void test("measures random access ranges by index, reversed ones too", () => {
  const vector: Vector<number> = new Vector([1, 2, 3]);
  assert.equal(distance(vector.begin().next(), vector.end()), 2);
  assert.equal(distance(vector.rbegin(), vector.rend()), 3);
  assert.equal(distance(vector.rbegin().next(), vector.rend()), 2);
});

void test("counts the steps of other ranges", () => {
  const list: List<number> = new List([1, 2, 3]);
  assert.equal(distance(list.begin(), list.end()), 3);
  assert.equal(distance(list.end(), list.end()), 0);
});

void test("calls the methods of an iterator of another realm", () => {
  // WITHOUT next() AND equals(), ONLY index() MEASURES THE RANGE
  const range: Vector.Iterator<number>[] = runInNewContext(
    "[{ index: () => 1 }, { index: () => 4 }]",
  );
  assert.equal(distance(range[0], range[1]), 3);

  const reversed: Vector.ReverseIterator<number>[] = runInNewContext(
    "[4, 1].map((i) => ({ base: () => null, index: () => i }))",
  );
  assert.equal(distance(reversed[0], reversed[1]), 3);
});
