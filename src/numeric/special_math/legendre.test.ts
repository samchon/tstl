import assert from "node:assert/strict";
import { test } from "vitest";

import { legendre } from "./legendre";

void test("evaluates the order-zero polynomial", () => {
  // P_3(x) = (5x³ - 3x) / 2
  assert.equal(legendre(3, 0.5), -0.4375);
  assert.equal(legendre(0, 0.3), 1);
});
