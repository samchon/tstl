import assert from "node:assert/strict";
import { test } from "vitest";

import { legendre } from "./legendre";

void test("evaluates the order-zero polynomial", () => {
  // P_3(x) = (5x³ - 3x) / 2
  assert.equal(legendre(3, 0.5), -0.4375);
  assert.equal(legendre(0, 0.3), 1);
});

void test("keeps a large degree finite and propagates NaN", () => {
  assert.equal(legendre(100000, 0.5), -0.0019171627205303101);
  assert.ok(Number.isNaN(legendre(100000, NaN)));
});
