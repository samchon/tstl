import assert from "node:assert/strict";
import { test } from "vitest";

import { SeededRandom } from "../internal/test/SeededRandom";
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

void test("finds both within 3N / 2 comparisons", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (let length: number = 1; length <= 40; ++length)
    for (const keys of [2, 100]) {
      const values: Item[] = random
        .integers(length, 0, keys)
        .map((key, id) => [key, String(id)]);
      const sorted: number[] = values.map((x) => x[0]).sort((x, y) => x - y);
      let comparisons: number = 0;
      const found = minmax(values, (x, y) => (++comparisons, by_key(x, y)));

      // THE LEFTMOST OF EACH
      assert.equal(
        found.first,
        values.find((x) => x[0] === sorted[0]),
      );
      assert.equal(
        found.second,
        values.find((x) => x[0] === sorted[length - 1]),
      );
      assert.ok(
        comparisons <= Math.floor((3 * length) / 2),
        `${comparisons} comparisons of ${length} elements`,
      );
    }
});

void test("passes the current maximum as the left argument", () => {
  const calls: string[] = [];
  minmax([1, 2], (x: number, y: number): boolean => {
    calls.push(`${x}<${y}`);
    return x < y;
  });
  assert.deepEqual(calls, ["2<1", "1<2"]);
});
