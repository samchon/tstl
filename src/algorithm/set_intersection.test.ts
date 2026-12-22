import assert from "node:assert/strict";
import { test } from "vitest";

import { exercise_sorted_ranges } from "../internal/test/exercise_sorted_ranges";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/set_intersection";
import { set_intersection } from "./set_intersection";

void test("keeps the smaller multiplicity of each common element", () => {
  const x: number[] = [1, 1, 2, 5];
  const y: number[] = [1, 3, 5, 6];
  const output: number[] = new Array<number>(4).fill(0);
  assert.equal(
    set_intersection(begin(x), end(x), begin(y), end(y), begin(output)).index(),
    2,
  );
  assert.deepEqual(output.slice(0, 2), [1, 5]);
  assert.equal(
    ranges
      .set_intersection(
        [3, 1],
        [3, 2],
        begin(output),
        (a: number, b: number) => a > b,
      )
      .index(),
    1,
  );
});

void test("takes the common elements from the first range within 2N - 1 comparisons", () => {
  exercise_sorted_ranges({
    operate: set_intersection,
    select: (x, y) => x.slice(0, y.length),
    comparisons: (length) => 2 * length - 1,
  });
});
