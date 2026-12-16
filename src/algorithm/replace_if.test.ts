import assert from "node:assert/strict";
import { test } from "vitest";

import { truthy } from "../internal/test/truthy";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/replace_if";
import { replace_if } from "./replace_if";

void test("replaces every element meeting the predicate", () => {
  const values: number[] = [1, 2, 3, 4];
  replace_if(begin(values), end(values), (x: number) => x % 2 === 0, 0);
  assert.deepEqual(values, [1, 0, 3, 0]);
  ranges.replace_if(values, (x: number) => x > 2, 9);
  assert.deepEqual(values, [1, 0, 9, 0]);
});

void test("replaces only on a predicate result of true", () => {
  const values: number[] = [1, 2, 3];
  replace_if(
    begin(values),
    end(values),
    truthy((x: number) => x % 2),
    0,
  );
  assert.deepEqual(values, [1, 2, 3]);
});
