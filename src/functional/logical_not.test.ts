import assert from "node:assert/strict";
import { test } from "vitest";

import { logical_not } from "./logical_not";

void test("negates truthiness", () => {
  assert.equal(logical_not(0), true);
  assert.equal(logical_not("a"), false);
});
