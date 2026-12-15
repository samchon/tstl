import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/remove";
import { remove } from "./remove";

void test("compacts the kept elements to the front and returns their end", () => {
  const values: number[] = [1, 2, 1, 3, 1];
  assert.equal(remove(begin(values), end(values), 1).index(), 2);
  assert.deepEqual(values.slice(0, 2), [2, 3]);
  const others: number[] = [4, 5];
  assert.equal(ranges.remove(others, 9).index(), 2);
  assert.deepEqual(others, [4, 5]);
});
