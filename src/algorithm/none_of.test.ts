import assert from "node:assert/strict";
import { test } from "vitest";

import { truthy } from "../internal/test/truthy";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/none_of";
import { none_of } from "./none_of";

void test("holds only when no element meets the predicate", () => {
  const values: number[] = [1, 3, 4];
  const even = (x: number): boolean => x % 2 === 0;
  assert.equal(none_of(begin(values), end(values), even), false);
  assert.equal(none_of(begin(values), end(values).prev(), even), true);
  assert.equal(ranges.none_of(values, even), false);
});

void test("fails only on a predicate result of true", () => {
  assert.equal(
    ranges.none_of(
      [0, 0, 3],
      truthy((x: number) => x),
    ),
    true,
  );
});
