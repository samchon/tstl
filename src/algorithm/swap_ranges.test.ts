import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/swap_ranges";
import { swap_ranges } from "./swap_ranges";

void test("exchanges elements pairwise and returns the second end", () => {
  const x: number[] = [1, 2, 3];
  const y: number[] = [4, 5, 6, 7];
  assert.equal(swap_ranges(begin(x), end(x).prev(), begin(y)).index(), 2);
  assert.deepEqual(
    [x, y],
    [
      [4, 5, 3],
      [1, 2, 6, 7],
    ],
  );
  assert.equal(ranges.swap_ranges([9], x).index(), 1);
  assert.deepEqual(x, [9, 5, 3]);
});

void test("stops the ranges form at the end of the shorter range", () => {
  const long: number[] = [1, 2, 3];
  const short: number[] = [8, 9];
  assert.equal(ranges.swap_ranges(long, short).index(), 2);
  assert.deepEqual(
    [long, short],
    [
      [8, 9, 3],
      [1, 2],
    ],
  );
});
