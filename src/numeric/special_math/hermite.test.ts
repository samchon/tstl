import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../../exception/InvalidArgument";
import { assert_close } from "../../internal/test/assert_close";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { hermite } from "./hermite";

void test("matches the expanded polynomials", () => {
  assert.equal(hermite(0, 5), 1);
  assert.equal(hermite(1, 5), 10);
  // H_10(x) = 1024x^10 - 23040x^8 + 161280x^6 - 403200x^4 + 302400x^2 - 30240
  assert.equal(hermite(10, 3), -3093984);
  assert.equal(hermite(2.9, 1), hermite(2, 1));
});

void test("overflows to Infinity, then to NaN, without scaling", () => {
  // H_4 AND H_5 OVERFLOW TO Infinity; H_6 TAKES x H_5 - 5 H_4 = ∞ - ∞
  assert.equal(hermite(5, 1e100), Infinity);
  assert.ok(Number.isNaN(hermite(6, 1e100)));
  assert.ok(Number.isNaN(hermite(100, 1e10)));
});

void test("meets ∞ - ∞ from degree 3 at an infinite argument", () => {
  assert.equal(hermite(0, -Infinity), 1);
  assert.equal(hermite(1, -Infinity), -Infinity);
  assert.equal(hermite(2, -Infinity), Infinity);
  assert.ok(Number.isNaN(hermite(3, -Infinity)));
  assert.ok(Number.isNaN(hermite(4, Infinity)));
});

void test("rescales the recurrence from degree 6565", () => {
  // H_(2k+1)(0) = 0, WHICH THE UNSCALED RECURRENCE LOSES TO 0 x Infinity
  assert.ok(Number.isNaN(hermite(1001, 0)));
  assert.ok(Object.is(hermite(30001, 0), 0));
  assert.ok(Object.is(hermite(30001, -0), -0));
  // A RESULT BEYOND THE DOUBLE RANGE IS NaN
  assert.ok(Number.isNaN(hermite(30000, 0.5)));
  assert.ok(Number.isNaN(hermite(100000, Infinity)));
});

void test("reaches degree 1e6 without recursion and gives up past it", () => {
  // H_2k(0) = (-1)^k (2k)! / k! OVERFLOWS
  assert.ok(Number.isNaN(hermite(1_000_000, 0)));
  // THE RECURRENCE WOULD TAKE 1e300 STEPS, OR NEVER END
  for (const n of [1_000_001, 1e300, Infinity])
    assert.ok(Number.isNaN(hermite(n, 0)));
});

void test("propagates NaN", () => {
  assert.ok(Number.isNaN(hermite(NaN, 0.5)));
  assert.ok(Number.isNaN(hermite(2, NaN)));
  assert.equal(hermite(0, NaN), 1);
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("hermite"))
    assert_close(
      hermite(args[0], args[1]),
      expected,
      special_math_fixture.TOLERANCE,
      `H(${args})`,
    );
});

void test("rejects a negative degree", () => {
  assert.throws(() => hermite(-1, 0), InvalidArgument);
});
