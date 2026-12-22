import assert from "node:assert/strict";
import { test } from "vitest";

import { ForwardProbe } from "../internal/test/ForwardProbe";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/partition_point";
import { partition_point } from "./partition_point";

void test("returns the end of the leading run that meets the predicate", () => {
  const values: number[] = [2, 4, 6, 1, 3];
  const even = (x: number): boolean => x % 2 === 0;
  assert.equal(partition_point(begin(values), end(values), even).index(), 3);
  assert.equal(ranges.partition_point([1, 3], even).index(), 0);
  assert.equal(ranges.partition_point([2, 4], even).index(), 2);
});

void test("finds every point of every length in logarithmic applications", () => {
  for (let length: number = 0; length <= 40; ++length) {
    const values: number[] = Array.from({ length }, (_, i) => i);
    for (let point: number = 0; point <= length; ++point) {
      let calls: number = 0;
      assert.equal(
        partition_point(
          new ForwardProbe(values, 0),
          new ForwardProbe(values, length),
          (x) => (++calls, x < point),
        ).position,
        point,
      );
      assert.ok(calls <= Math.ceil(Math.log2(length + 1)));
      assert.equal(
        partition_point(begin(values), end(values), (x) => x < point).index(),
        point,
      );
    }
  }
});
