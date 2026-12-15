import assert from "node:assert/strict";
import { test } from "vitest";

import { greater } from "../functional/greater";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/sort_heap";
import { sort_heap } from "./sort_heap";

void test("turns a heap into a sorted range", () => {
  const values: number[] = [9, 5, 8, 1, 2, 3, 4];
  sort_heap(begin(values), end(values));
  assert.deepEqual(values, [1, 2, 3, 4, 5, 8, 9]);
  const min_heap: number[] = [0, 3, 1];
  ranges.sort_heap(min_heap, greater);
  assert.deepEqual(min_heap, [3, 1, 0]);
});
