import assert from "node:assert/strict";
import { test } from "vitest";

import { assert_close } from "../../internal/test/assert_close";
import { laguerre } from "./laguerre";

void test("evaluates the order-zero polynomial", () => {
  // L_3(x) = (-x³ + 9x² - 18x + 6) / 6
  assert_close(laguerre(3, 2), -1 / 3, { relative: 1e-15 }, "L_3(2)");
});

void test("tends to (-x)^n / n! at an infinite argument", () => {
  assert.equal(laguerre(0, Infinity), 1);
  assert.equal(laguerre(3, Infinity), -Infinity);
  assert.equal(laguerre(3, -Infinity), Infinity);
  // THE LIMIT NEEDS NO RECURRENCE, EVEN PAST DEGREE 1e6
  assert.equal(laguerre(1e300, Infinity), Infinity);
});

void test("propagates NaN", () => {
  // L_0 = 1 DOES NOT DEPEND ON x, BUT A NaN x STILL GIVES NaN
  assert.ok(Number.isNaN(laguerre(0, NaN)));
  assert.ok(Number.isNaN(laguerre(NaN, 0.5)));
});
