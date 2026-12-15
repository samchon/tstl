import assert from "node:assert/strict";
import { test } from "vitest";

import { greater } from "../functional/greater";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/pop_heap";
import { pop_heap } from "./pop_heap";

void test("moves the top to the back and restores the heap before it", () => {
  const values: number[] = [9, 5, 8, 1, 2, 3, 4];
  pop_heap(begin(values), end(values));
  assert.equal(values[6], 9);
  assert.equal(values[0], 8);
  for (let i: number = 1; i < 6; ++i) assert.ok(values[(i - 1) >> 1] >= values[i]);
  const min_heap: number[] = [0, 3, 1];
  ranges.pop_heap(min_heap, greater);
  assert.deepEqual(min_heap, [1, 3, 0]);
});
