import assert from "node:assert/strict";
import { test } from "vitest";

import { bit_and } from "./bit_and";

void test("keeps the bits set in both operands", () => {
  assert.equal(bit_and(0b0110, 0b0011), 0b0010);
});
