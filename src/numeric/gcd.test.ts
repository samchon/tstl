import assert from "node:assert/strict";
import { test } from "vitest";

import { gcd } from "./gcd";

void test("returns the non-negative greatest common divisor", () => {
  assert.equal(gcd(12, 18), 6);
  assert.equal(gcd(17, 5), 1);
  assert.equal(gcd(-6, 0), 6);
  assert.equal(gcd(0, -6), 6);
  assert.equal(gcd(-4, -6), 2);
  assert.equal(gcd(0, 0), 0);
});

void test("returns NaN for a NaN or infinite operand, except gcd(0, Infinity)", () => {
  for (const [x, y] of [
    [6, Infinity],
    [Infinity, 6],
    [-Infinity, Infinity],
    [NaN, 6],
    [6, NaN],
  ])
    assert.equal(gcd(x, y), NaN, `gcd(${x}, ${y})`);
  assert.equal(gcd(0, -Infinity), Infinity);
  assert.equal(gcd(NaN, 0), NaN);
});
