import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/for_each";
import { for_each } from "./for_each";

void test("visits every element in order and returns the function", () => {
  const values: number[] = [1, 2, 3];
  const seen: number[] = [];
  const visit = (x: number): number => seen.push(x);
  assert.equal(for_each(begin(values), end(values), visit), visit);
  ranges.for_each(values, visit);
  assert.deepEqual(seen, [1, 2, 3, 1, 2, 3]);
});
