import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/find_end";
import { find_end } from "./find_end";

void test("compares only where the subsequence still fits", () => {
  let comparisons: number = 0;
  const equal = (x: number, y: number): boolean => (++comparisons, x === y);

  // AT MOST M * (N - M + 1), REACHED WHEN EVERY WINDOW MATCHES
  const ones: number[] = [1, 1, 1, 1, 1];
  assert.equal(ranges.find_end(ones, [1, 1, 1], equal).index(), 2);
  assert.equal(comparisons, 9);

  comparisons = 0;
  assert.ok(ranges.find_end([1, 1], ones, equal).index() === 2);
  assert.equal(comparisons, 0);
});

void test("returns the last occurrence of a subsequence", () => {
  const values: number[] = [1, 2, 1, 2, 1];
  const needle: number[] = [1, 2];
  assert.equal(
    find_end(begin(values), end(values), begin(needle), end(needle)).index(),
    2,
  );
  const tail: number[] = [2, 1];
  assert.equal(ranges.find_end(values, tail).index(), 3);
  const missing: number[] = [2, 2];
  assert.ok(ranges.find_end(values, missing).equals(end(values)));
  const empty: number[] = [];
  assert.ok(ranges.find_end(values, empty).equals(end(values)));
  assert.equal(
    ranges
      .find_end(values, [3, 4], (x: number, y: number) => x + 2 === y)
      .index(),
    2,
  );
});
