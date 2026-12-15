import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/replace";
import { replace } from "./replace";

void test("replaces every element equal to the old value", () => {
  const values: number[] = [1, 2, 1];
  replace(begin(values), end(values), 1, 0);
  assert.deepEqual(values, [0, 2, 0]);
  ranges.replace(values, 2, 5);
  assert.deepEqual(values, [0, 5, 0]);
});
