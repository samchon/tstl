import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/remove_if";
import { remove_if } from "./remove_if";

void test("keeps the failing elements in their order", () => {
  const values: number[] = [1, 2, 3, 4, 5];
  const even = (x: number): boolean => x % 2 === 0;
  assert.equal(remove_if(begin(values), end(values), even).index(), 3);
  assert.deepEqual(values.slice(0, 3), [1, 3, 5]);
  assert.equal(ranges.remove_if(values, () => true).index(), 0);
});
