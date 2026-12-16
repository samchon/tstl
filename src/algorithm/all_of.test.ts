import assert from "node:assert/strict";
import { test } from "vitest";

import { truthy } from "../internal/test/truthy";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/all_of";
import { all_of } from "./all_of";

void test("holds only when no element fails the predicate", () => {
  const values: number[] = [2, 4, 5];
  const even = (x: number): boolean => x % 2 === 0;
  assert.equal(all_of(begin(values), end(values).prev(), even), true);
  assert.equal(all_of(begin(values), end(values), even), false);
  assert.equal(all_of(begin(values), begin(values), even), true);
  assert.equal(
    ranges.all_of(values, (x: number) => x > 1),
    true,
  );
});

void test("fails only on a predicate result of false", () => {
  const values: number[] = [1, 2, 3];
  assert.equal(
    all_of(
      begin(values),
      end(values),
      truthy((x: number) => x % 2),
    ),
    true,
  );
});
