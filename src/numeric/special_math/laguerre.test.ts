import assert from "node:assert/strict";
import { test } from "vitest";

import { laguerre } from "./laguerre";

void test("evaluates the order-zero polynomial", () => {
  // L_3(x) = (-x³ + 9x² - 18x + 6) / 6
  assert.equal(laguerre(3, 2), -1 / 3);
});
