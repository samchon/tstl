import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/partition_point";
import { partition_point } from "./partition_point";

void test("returns the end of the leading run that meets the predicate", () => {
  const values: number[] = [2, 4, 6, 1, 3];
  const even = (x: number): boolean => x % 2 === 0;
  assert.equal(partition_point(begin(values), end(values), even).index(), 3);
  assert.equal(ranges.partition_point([1, 3], even).index(), 0);
  assert.equal(ranges.partition_point([2, 4], even).index(), 2);
});
