import assert from "node:assert/strict";
import { test } from "vitest";

import { min } from "./min";

type Item = [number, string];
const by_key = (x: Item, y: Item): boolean => x[0] < y[0];
const items: Item[] = [
  [1, "a"],
  [3, "b"],
  [3, "c"],
  [1, "d"],
];

void test("returns the leftmost smallest element", () => {
  assert.equal(min(items, by_key)[1], "a");
  assert.equal(min([3, 1, 2]), 1);
});
