import assert from "node:assert/strict";
import { test } from "vitest";

import { truthy } from "../internal/test/truthy";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/any_of";
import { any_of } from "./any_of";

void test("holds once any element meets the predicate", () => {
  const values: number[] = [1, 3, 4];
  const even = (x: number): boolean => x % 2 === 0;
  assert.equal(any_of(begin(values), end(values), even), true);
  assert.equal(any_of(begin(values), end(values).prev(), even), false);
  assert.equal(any_of(begin(values), begin(values), even), false);
  assert.equal(ranges.any_of(values, even), true);
});

void test("holds only on a predicate result of true", () => {
  const values: number[] = [0, 0, 3];
  assert.equal(
    any_of(
      begin(values),
      end(values),
      truthy((x: number) => x),
    ),
    false,
  );
});
