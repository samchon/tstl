import assert from "node:assert/strict";
import { test } from "vitest";

import { exercise_sorted_ranges } from "../internal/test/exercise_sorted_ranges";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/merge";
import { merge } from "./merge";

void test("merges sorted ranges, taking ties from the first range first", () => {
  type Item = [number, string];
  const by_key = (x: Item, y: Item): boolean => x[0] < y[0];
  const x: Item[] = [
    [1, "a"],
    [3, "b"],
    [3, "c"],
  ];
  const y: Item[] = [
    [0, "d"],
    [3, "e"],
    [4, "f"],
  ];
  const output: Item[] = new Array<Item>(6);
  assert.equal(
    merge(begin(x), end(x), begin(y), end(y), begin(output), by_key).index(),
    6,
  );
  assert.equal(output.map((item: Item) => item[1]).join(""), "dabcef");
  const numbers: number[] = [0, 0, 0];
  assert.equal(ranges.merge([2], [1, 3], begin(numbers)).index(), 3);
  assert.deepEqual(numbers, [1, 2, 3]);
  assert.equal(ranges.merge([5, 6], [1], begin(numbers)).index(), 3);
  assert.deepEqual(numbers, [1, 5, 6]);
});

void test("merges random ranges stably within N - 1 comparisons", () => {
  exercise_sorted_ranges({
    operate: merge,
    select: (x, y) => [...x, ...y],
    comparisons: (length) => length - 1,
  });
});
