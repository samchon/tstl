import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/includes";
import { includes } from "./includes";

void test("checks inclusion with multiplicity", () => {
  const values: number[] = [1, 1, 2, 4];
  const twice: number[] = [1, 1];
  assert.equal(
    includes(begin(values), end(values), begin(twice), end(twice)),
    true,
  );
  assert.equal(ranges.includes([1, 2], [1, 1]), false);
  assert.equal(ranges.includes([1], [1, 2]), false);
  assert.equal(ranges.includes(values, [3]), false);
  assert.equal(ranges.includes(values, [5]), false);
  assert.equal(ranges.includes(values, []), true);
  assert.equal(
    ranges.includes([4, 2, 1], [4, 1], (x: number, y: number) => x > y),
    true,
  );
});
