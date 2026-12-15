import assert from "node:assert/strict";
import { test } from "vitest";

import { bit_or } from "./bit_or";

void test("keeps the bits set in either operand", () => {
  assert.equal(bit_or(0b0110, 0b0011), 0b0111);
});
