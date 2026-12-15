import assert from "node:assert/strict";
import { test } from "vitest";

import { greater } from "../functional/greater";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/is_heap";
import { is_heap } from "./is_heap";

void test("holds only for a max-heap under the comparator", () => {
  const heap: number[] = [9, 5, 4, 1, 2, 3];
  assert.equal(is_heap(begin(heap), end(heap)), true);
  const broken: number[] = [1, 5, 3];
  assert.equal(is_heap(begin(broken), end(broken)), false);
  assert.equal(ranges.is_heap([1, 5, 3], greater), true);
});
