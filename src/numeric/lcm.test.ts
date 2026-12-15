import assert from "node:assert/strict";
import { test } from "vitest";

import { lcm } from "./lcm";

void test("returns the non-negative least common multiple", () => {
  assert.equal(lcm(4, 6), 12);
  assert.equal(lcm(-12, 18), 36);
  assert.equal(lcm(7, -3), 21);
  assert.equal(lcm(0, 5), 0);
  assert.equal(lcm(5, 0), 0);
});
