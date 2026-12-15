import assert from "node:assert/strict";
import { test } from "vitest";

import { bit_xor } from "./bit_xor";

void test("keeps the bits set in exactly one operand", () => {
  assert.equal(bit_xor(0b0110, 0b0011), 0b0101);
});
