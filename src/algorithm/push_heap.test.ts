import assert from "node:assert/strict";
import { test } from "vitest";

import { greater } from "../functional/greater";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/push_heap";
import { push_heap } from "./push_heap";

void test("sifts the last element up into a heap", () => {
  const values: number[] = [9, 5, 4, 1, 2, 3, 8];
  push_heap(begin(values), end(values));
  assert.deepEqual(values, [9, 5, 8, 1, 2, 3, 4]);
  const min_heap: number[] = [1, 3, 0];
  ranges.push_heap(min_heap, greater);
  assert.deepEqual(min_heap, [0, 3, 1]);
});
