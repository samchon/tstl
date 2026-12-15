import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/is_sorted_until";
import { is_sorted_until } from "./is_sorted_until";

void test("returns the first element out of order", () => {
  const values: number[] = [1, 2, 2, 1, 3];
  assert.equal(is_sorted_until(begin(values), end(values)).index(), 3);
  const empty: number[] = [];
  assert.ok(is_sorted_until(begin(empty), end(empty)).equals(end(empty)));
  assert.equal(
    ranges.is_sorted_until([3, 2, 4], (x: number, y: number) => x > y).index(),
    2,
  );
  assert.equal(ranges.is_sorted_until([1, 2]).index(), 2);
});
