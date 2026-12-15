import assert from "node:assert/strict";
import { test } from "vitest";

import { Atomic } from "../internal/test/Atomic";
import { greater } from "./greater";

void test("holds only when the first is greater than the second", () => {
  assert.equal(greater(2, 1), true);
  assert.equal(greater(1, 2), false);
  assert.equal(greater(new Atomic(1), new Atomic(1)), false);
});
