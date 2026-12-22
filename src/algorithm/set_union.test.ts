import assert from "node:assert/strict";
import { test } from "vitest";

import { exercise_sorted_ranges } from "../internal/test/exercise_sorted_ranges";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/set_union";
import { set_union } from "./set_union";

void test("keeps the larger multiplicity of each element", () => {
  const x: number[] = [1, 1, 2, 5];
  const y: number[] = [1, 3, 5, 6];
  const output: number[] = new Array<number>(8).fill(0);
  assert.equal(
    set_union(begin(x), end(x), begin(y), end(y), begin(output)).index(),
    6,
  );
  assert.deepEqual(output.slice(0, 6), [1, 1, 2, 3, 5, 6]);
  assert.equal(
    ranges
      .set_union([3, 1], [2], begin(output), (a: number, b: number) => a > b)
      .index(),
    3,
  );
  assert.deepEqual(output.slice(0, 3), [3, 2, 1]);
});

void test("takes the common elements from the first range within 2N - 1 comparisons", () => {
  exercise_sorted_ranges({
    operate: set_union,
    select: (x, y) => [...x, ...y.slice(x.length)],
    comparisons: (length) => 2 * length - 1,
  });
});
