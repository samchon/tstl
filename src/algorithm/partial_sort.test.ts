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

void test("stays within N log M comparisons", () => {
  const values: number[] = new SeededRandom(1).integers(1024, 0, 1_000_000);
  const expected: number[] = values
    .slice()
    .sort((x, y) => x - y)
    .slice(0, 512);
  let comparisons: number = 0;
  partial_sort(
    begin(values),
    begin(values).advance(512),
    end(values),
    (x: number, y: number) => (++comparisons, x < y),
  );
  assert.deepEqual(values.slice(0, 512), expected);
  assert.ok(comparisons <= 4 * 1024 * Math.log2(512), String(comparisons));
});
