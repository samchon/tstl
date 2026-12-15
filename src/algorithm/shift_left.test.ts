import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/shift_left";
import { shift_left } from "./shift_left";

void test("moves elements n places toward the front", () => {
  const values: number[] = [1, 2, 3, 4, 5];
  assert.equal(shift_left(begin(values), end(values), 2).index(), 3);
  assert.deepEqual(values.slice(0, 3), [3, 4, 5]);
  assert.equal(shift_left(begin(values), end(values), 0).index(), 5);
  assert.equal(shift_left(begin(values), end(values), 5).index(), 0);
  const others: number[] = [1, 2, 3];
  ranges.shift_left(others, 1);
  assert.deepEqual(others.slice(0, 2), [2, 3]);
});
