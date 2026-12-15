import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/equal";
import { equal } from "./equal";

void test("compares a range with the elements a second iterator walks", () => {
  const x: number[] = [1, 2, 3];
  const y: number[] = [1, 2, 4, 5];
  assert.equal(equal(begin(x), end(x).prev(), begin(y)), true);
  assert.equal(equal(begin(x), end(x), begin(y)), false);
  assert.equal(
    equal(begin(x), end(x), begin(y), (a: number, b: number) => a <= b),
    true,
  );
  assert.equal(ranges.equal(x, [1, 2, 3]), true);
  assert.equal(ranges.equal(x, y.slice(0, 3)), false);
  assert.equal(ranges.equal(x, [1, 2]), false);
});
