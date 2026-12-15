import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/is_sorted";
import { is_sorted } from "./is_sorted";

void test("holds when no element is less than its predecessor", () => {
  const values: number[] = [1, 2, 2, 3];
  assert.equal(is_sorted(begin(values), end(values)), true);
  assert.equal(ranges.is_sorted([2, 1]), false);
  assert.equal(
    ranges.is_sorted([3, 2, 2], (x: number, y: number) => x > y),
    true,
  );
});
