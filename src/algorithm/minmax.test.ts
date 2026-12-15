import assert from "node:assert/strict";
import { test } from "vitest";

import { minmax } from "./minmax";

type Item = [number, string];
const by_key = (x: Item, y: Item): boolean => x[0] < y[0];
const items: Item[] = [
  [1, "a"],
  [3, "b"],
  [3, "c"],
  [1, "d"],
];

void test("returns the leftmost smallest and the rightmost largest", () => {
  const found = minmax(items, by_key);
  assert.deepEqual([found.first[1], found.second[1]], ["a", "c"]);
  const numbers = minmax([2, 5, 1]);
  assert.deepEqual([numbers.first, numbers.second], [1, 5]);
});
