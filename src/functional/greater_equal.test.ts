import assert from "node:assert/strict";
import { test } from "vitest";

import { Atomic } from "../internal/test/Atomic";
import { greater_equal } from "./greater_equal";

void test("holds when the first is greater than or equal to the second", () => {
  assert.equal(greater_equal(2, 1), true);
  assert.equal(greater_equal(1, 2), false);
  assert.equal(greater_equal(new Atomic(1), new Atomic(1)), true);
});
