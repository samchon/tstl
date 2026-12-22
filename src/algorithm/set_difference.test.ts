import assert from "node:assert/strict";
import { test } from "vitest";

import { exercise_sorted_ranges } from "../internal/test/exercise_sorted_ranges";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/set_difference";
import { set_difference } from "./set_difference";

void test("keeps the elements of the first range the second lacks", () => {
  const x: number[] = [1, 1, 2, 5, 7];
  const y: number[] = [1, 3, 5];
  const output: number[] = new Array<number>(5).fill(0);
  assert.equal(
    set_difference(begin(x), end(x), begin(y), end(y), begin(output)).index(),
    3,
  );
  assert.deepEqual(output.slice(0, 3), [1, 2, 7]);
  assert.equal(
    ranges
      .set_difference(
        [3, 1],
        [3],
        begin(output),
        (a: number, b: number) => a > b,
      )
      .index(),
    1,
  );
  assert.equal(output[0], 1);
});

void test("drops the first elements of each common key within 2N - 1 comparisons", () => {
  exercise_sorted_ranges({
    operate: set_difference,
    select: (x, y) => x.slice(y.length),
    comparisons: (length) => 2 * length - 1,
  });
});
