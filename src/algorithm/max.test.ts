import assert from "node:assert/strict";
import { test } from "vitest";

import { max } from "./max";

type Item = [number, string];
const by_key = (x: Item, y: Item): boolean => x[0] < y[0];
const items: Item[] = [
  [1, "a"],
  [3, "b"],
  [3, "c"],
  [1, "d"],
];

void test("returns the leftmost largest element", () => {
  assert.equal(max(items, by_key)[1], "b");
  assert.equal(max([3, 1, 2]), 3);
});
