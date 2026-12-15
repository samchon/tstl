import assert from "node:assert/strict";
import { test } from "vitest";

import { logical_and } from "./logical_and";

void test("holds only when both operands are truthy", () => {
  assert.equal(logical_and(1, 2), true);
  assert.equal(logical_and(1, 0), false);
  assert.equal(logical_and(0, 1), false);
});
