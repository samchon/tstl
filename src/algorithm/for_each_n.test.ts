import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import * as ranges from "../ranges/algorithm/for_each_n";
import { for_each_n } from "./for_each_n";

void test("visits the first n elements and returns the position after them", () => {
  const values: number[] = [1, 2, 3];
  const seen: number[] = [];
  assert.equal(
    for_each_n(begin(values), 2, (x: number) => seen.push(x)).index(),
    2,
  );
  assert.equal(
    ranges.for_each_n(values, 0, (x: number) => seen.push(x)).index(),
    0,
  );
  assert.deepEqual(seen, [1, 2]);
});
