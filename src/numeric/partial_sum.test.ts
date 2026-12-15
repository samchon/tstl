import assert from "node:assert/strict";
import { test } from "vitest";

import { back_inserter } from "../iterator/back_inserter";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/numeric/partial_sum";
import { multiplies } from "./multiplies";
import { partial_sum } from "./partial_sum";

void test("writes each running total, by plus by default", () => {
  const values: number[] = [1, 2, 3, 4];
  assert.equal(
    partial_sum(begin(values), end(values), begin(values)).index(),
    4,
  );
  assert.deepEqual(values, [1, 3, 6, 10]);

  const products: number[] = [];
  ranges.partial_sum([1, 2, 3, 4], back_inserter(products), multiplies);
  assert.deepEqual(products, [1, 2, 6, 24]);
});

void test("writes nothing for an empty range", () => {
  const input: number[] = [];
  const output: number[] = [0];
  assert.equal(ranges.partial_sum(input, begin(output)).index(), 0);
  assert.deepEqual(output, [0]);
});
