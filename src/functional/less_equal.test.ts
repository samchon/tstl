import assert from "node:assert/strict";
import { test } from "vitest";

import { Atomic } from "../internal/test/Atomic";
import { less_equal } from "./less_equal";

void test("holds when the first is less than or equal to the second", () => {
  assert.equal(less_equal(1, 2), true);
  assert.equal(less_equal(2, 1), false);
  assert.equal(less_equal(new Atomic(1), new Atomic(1)), true);
});
