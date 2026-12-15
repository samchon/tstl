import assert from "node:assert/strict";
import { test } from "vitest";

import { logical_or } from "./logical_or";

void test("holds when either operand is truthy", () => {
  assert.equal(logical_or(0, 2), true);
  assert.equal(logical_or(1, 0), true);
  assert.equal(logical_or(0, 0), false);
});
