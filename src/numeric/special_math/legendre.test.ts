import assert from "node:assert/strict";
import { test } from "vitest";

import { legendre } from "./legendre";

void test("evaluates the order-zero polynomial", () => {
  // P_3(x) = (5x³ - 3x) / 2
  assert.equal(legendre(3, 0.5), -0.4375);
  assert.equal(legendre(0, 0.3), 1);
});

void test("propagates NaN", () => {
  // P_0 = 1 DOES NOT DEPEND ON x, BUT A NaN x STILL GIVES NaN
  assert.ok(Number.isNaN(legendre(0, NaN)));
  assert.ok(Number.isNaN(legendre(NaN, 0.5)));
});
