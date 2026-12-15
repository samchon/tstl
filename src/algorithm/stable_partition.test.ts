import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/stable_partition";
import { stable_partition } from "./stable_partition";

void test("partitions while keeping each side in its original order", () => {
  const values: number[] = [1, 2, 3, 4, 5, 6];
  const middle = stable_partition(
    begin(values),
    end(values),
    (x: number) => x % 2 === 0,
  );
  assert.equal(middle.index(), 3);
  assert.deepEqual(values, [2, 4, 6, 1, 3, 5]);
  const all: number[] = [2, 4];
  assert.equal(ranges.stable_partition(all, (x: number) => x > 0).index(), 2);
});
