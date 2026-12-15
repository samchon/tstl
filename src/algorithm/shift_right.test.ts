import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/shift_right";
import { shift_right } from "./shift_right";

void test("moves elements n places toward the back", () => {
  const values: number[] = [1, 2, 3, 4, 5];
  assert.equal(shift_right(begin(values), end(values), 2).index(), 2);
  assert.deepEqual(values.slice(2), [1, 2, 3]);
  assert.equal(shift_right(begin(values), end(values), 0).index(), 0);
  assert.equal(shift_right(begin(values), end(values), 7).index(), 5);
  const others: number[] = [1, 2, 3];
  ranges.shift_right(others, 1);
  assert.deepEqual(others.slice(1), [1, 2]);
});
