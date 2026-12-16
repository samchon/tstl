import assert from "node:assert/strict";
import { test } from "vitest";

import { truthy } from "../internal/test/truthy";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/is_unique";
import { is_unique } from "./is_unique";

void test("holds when no two adjacent elements match", () => {
  const values: number[] = [1, 2, 1];
  assert.equal(is_unique(begin(values), end(values)), true);
  const repeated: number[] = [1, 2, 2];
  assert.equal(is_unique(begin(repeated), end(repeated)), false);
  assert.equal(
    ranges.is_unique([], (x: number, y: number) => x === y),
    true,
  );
  assert.equal(
    ranges.is_unique([1, 3], (x: number, y: number) => x % 2 === y % 2),
    false,
  );
});

void test("finds a duplicate only on a predicate result of true", () => {
  const values: number[] = [1, 1];
  assert.equal(
    is_unique(
      begin(values),
      end(values),
      truthy((x: number, y: number) => (x === y ? 1 : 0)),
    ),
    true,
  );
});
