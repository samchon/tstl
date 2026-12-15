import assert from "node:assert/strict";
import { test } from "vitest";

import { back_inserter } from "../iterator/back_inserter";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/numeric/exclusive_scan";
import { exclusive_scan } from "./exclusive_scan";
import { multiplies } from "./multiplies";

void test("writes each running total before the current value", () => {
  const values: number[] = [1, 2, 3];
  assert.equal(
    exclusive_scan(begin(values), end(values), begin(values), 10).index(),
    3,
  );
  assert.deepEqual(values, [10, 11, 13]);

  const products: number[] = [];
  ranges.exclusive_scan([2, 3, 4], back_inserter(products), 1, multiplies);
  assert.deepEqual(products, [1, 2, 6]);
});

void test("writes nothing for an empty range", () => {
  const input: number[] = [];
  const output: number[] = [0];
  assert.equal(ranges.exclusive_scan(input, begin(output), 1).index(), 0);
  assert.deepEqual(output, [0]);
});
