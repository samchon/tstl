import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/fill";
import { fill } from "./fill";

void test("assigns the value to every element of the range", () => {
  const values: number[] = [1, 2, 3];
  fill(begin(values).next(), end(values), 0);
  assert.deepEqual(values, [1, 0, 0]);
  ranges.fill(values, 5);
  assert.deepEqual(values, [5, 5, 5]);
});
