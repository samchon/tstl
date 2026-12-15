import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/partition";
import { partition } from "./partition";

void test("moves the elements meeting the predicate before the rest", () => {
  for (const values of [[1, 2, 3, 4, 5, 6], [2, 4], [1, 3], []]) {
    const even = (x: number): boolean => x % 2 === 0;
    const count: number = values.filter(even).length;
    const sorted: number[] = values.slice().sort((x, y) => x - y);
    const middle = partition(begin(values), end(values), even);
    assert.equal(middle.index(), count);
    assert.ok(values.slice(0, count).every(even));
    assert.ok(!values.slice(count).some(even));
    assert.deepEqual(
      values.slice().sort((x, y) => x - y),
      sorted,
    );
  }
  assert.equal(ranges.partition([5, 1, 6], (x: number) => x > 4).index(), 2);
});
