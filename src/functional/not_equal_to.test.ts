import assert from "node:assert/strict";
import { test } from "vitest";

import { Atomic } from "../internal/test/Atomic";
import { not_equal_to } from "./not_equal_to";

void test("negates equality, through equals() when an object has one", () => {
  assert.equal(not_equal_to(1, 2), true);
  assert.equal(not_equal_to(new Atomic(1), new Atomic(1)), false);
});
