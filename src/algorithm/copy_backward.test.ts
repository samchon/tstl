import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/copy_backward";
import { copy_backward } from "./copy_backward";

void test("copies backward so an overlapping right shift keeps every value", () => {
  const values: number[] = [1, 2, 3, 4, 0];
  const first = copy_backward(begin(values), end(values).prev(), end(values));
  assert.equal(first.index(), 1);
  assert.deepEqual(values, [1, 1, 2, 3, 4]);
  assert.equal(ranges.copy_backward([7], end(values)).index(), 4);
  assert.deepEqual(values, [1, 1, 2, 3, 7]);
});
