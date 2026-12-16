import assert from "node:assert/strict";
import { test } from "vitest";

import { assert_close } from "../../internal/test/assert_close";
import { laguerre } from "./laguerre";

void test("evaluates the order-zero polynomial", () => {
  // L_3(x) = (-x³ + 9x² - 18x + 6) / 6
  assert_close(laguerre(3, 2), -1 / 3, { relative: 1e-15 }, "L_3(2)");
});

void test("keeps a large degree finite and overflows to Infinity", () => {
  assert.equal(laguerre(100000, 0.5), 0.04594378351632991);
  // L_n(-x) GROWS AS e^(2√(nx)), BEYOND THE DOUBLE RANGE
  assert.equal(laguerre(1_000_000, -0.5), Infinity);
  assert.ok(Number.isNaN(laguerre(100000, Infinity)));
});
