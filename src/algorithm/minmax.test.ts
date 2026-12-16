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

void test("returns the leftmost smallest and the leftmost largest", () => {
  const found = minmax(items, by_key);
  assert.deepEqual([found.first[1], found.second[1]], ["a", "b"]);
  const numbers = minmax([2, 5, 1]);
  assert.deepEqual([numbers.first, numbers.second], [1, 5]);
});

void test("passes the current maximum as the left argument", () => {
  const calls: string[] = [];
  minmax([1, 2], (x: number, y: number): boolean => {
    calls.push(`${x}<${y}`);
    return x < y;
  });
  assert.deepEqual(calls, ["2<1", "1<2"]);
});
