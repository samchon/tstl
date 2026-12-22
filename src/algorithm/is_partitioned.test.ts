import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/is_partitioned";
import { is_partitioned } from "./is_partitioned";

void test("holds when no matching element follows a failing one", () => {
  const even = (x: number): boolean => x % 2 === 0;
  const values: number[] = [2, 4, 1, 3];
  assert.equal(is_partitioned(begin(values), end(values), even), true);
  assert.equal(ranges.is_partitioned([2, 1, 4], even), false);
  assert.equal(ranges.is_partitioned([], even), true);
});

void test("applies the predicate once to each element", () => {
  const seen: number[] = [];
  const values: number[] = [2, 4, 1, 3];
  assert.equal(
    is_partitioned(begin(values), end(values), (x: number) => {
      seen.push(x);
      return x % 2 === 0;
    }),
    true,
  );
  assert.deepEqual(seen, values);
});
