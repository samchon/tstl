import assert from "node:assert/strict";
import { test } from "vitest";

import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/partial_sort";
import { partial_sort } from "./partial_sort";

void test("sorts the smallest elements into the front", () => {
  const values: number[] = [5, 1, 4, 2, 3, 1];
  partial_sort(begin(values), begin(values).advance(3), end(values));
  assert.deepEqual(values.slice(0, 3), [1, 1, 2]);
  assert.deepEqual(
    values.slice(3).sort((x, y) => x - y),
    [3, 4, 5],
  );
  ranges.partial_sort(
    values,
    begin(values).advance(2),
    (x: number, y: number) => x > y,
  );
  assert.deepEqual(values.slice(0, 2), [5, 4]);
});

void test("swaps the leftmost smallest of the rest into each position", () => {
  const values: number[] = [2, 4, 3, 4, 0, 1, 0, 0, 2];
  partial_sort(begin(values), begin(values).advance(3), end(values));
  assert.deepEqual(values, [0, 0, 0, 4, 2, 1, 4, 3, 2]);
  const sorted: number[] = [1, 2, 3];
  partial_sort(begin(sorted), end(sorted), end(sorted));
  assert.deepEqual(sorted, [1, 2, 3]);

  type Item = [number, string];
  const items: Item[] = [
    [4, "a"],
    [0, "b"],
    [4, "c"],
    [3, "d"],
    [0, "e"],
  ];
  ranges.partial_sort(
    items,
    begin(items).advance(3),
    (x: Item, y: Item) => x[0] < y[0],
  );
  assert.deepEqual(
    items.map((item) => item[1]),
    ["b", "e", "d", "c", "a"],
  );
});

void test("performs M * N - M * (M + 1) / 2 comparisons", () => {
  const values: number[] = new SeededRandom(1).integers(64, 0, 1_000_000);
  const expected: number[] = values
    .slice()
    .sort((x, y) => x - y)
    .slice(0, 16);
  let comparisons: number = 0;
  partial_sort(
    begin(values),
    begin(values).advance(16),
    end(values),
    (x: number, y: number) => (++comparisons, x < y),
  );
  assert.deepEqual(values.slice(0, 16), expected);
  assert.equal(comparisons, 16 * 64 - (16 * 17) / 2);
});
