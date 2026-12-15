import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/lower_bound";
import { lower_bound } from "./lower_bound";

void test("returns the first element not less than the value in log time", () => {
  const values: number[] = [1, 2, 2, 2, 5];
  assert.equal(lower_bound(begin(values), end(values), 2).index(), 1);
  assert.equal(lower_bound(begin(values), end(values), 3).index(), 4);
  assert.equal(lower_bound(begin(values), end(values), 9).index(), 5);
  assert.equal(
    ranges.lower_bound([5, 3, 1], 3, (x: number, y: number) => x > y).index(),
    1,
  );

  const sorted: number[] = [];
  for (let i: number = 0; i < 1024; ++i) sorted.push(i);
  let comparisons: number = 0;
  lower_bound(
    begin(sorted),
    end(sorted),
    700,
    (x: number, y: number) => (++comparisons, x < y),
  );
  assert.ok(comparisons <= 11, String(comparisons));
});
