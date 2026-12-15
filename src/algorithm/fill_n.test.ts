import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/fill_n";
import { fill_n } from "./fill_n";

void test("assigns the value to n elements and returns their end", () => {
  const values: number[] = [1, 2, 3];
  assert.equal(fill_n(begin(values), 2, 0).index(), 2);
  assert.deepEqual(values, [0, 0, 3]);
  assert.equal(ranges.fill_n(values, 0, 9).index(), 0);
  assert.deepEqual(values, [0, 0, 3]);
});
