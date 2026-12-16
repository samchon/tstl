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

void test("returns NaN for a NaN or infinite operand and no zero", () => {
  assert.equal(lcm(4, Infinity), NaN);
  assert.equal(lcm(NaN, 4), NaN);
  assert.equal(lcm(Infinity, 0), 0);
});
