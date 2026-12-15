import { test } from "vitest";

import { assert_close } from "../../internal/test/assert_close";
import { laguerre } from "./laguerre";

void test("evaluates the order-zero polynomial", () => {
  // L_3(x) = (-x³ + 9x² - 18x + 6) / 6
  assert_close(laguerre(3, 2), -1 / 3, { relative: 1e-15 }, "L_3(2)");
});
