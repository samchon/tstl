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

void test("overflows to Infinity of the true sign", () => {
  // H_n(x) ≈ C e^(x²/2) cos(x √(2n + 1) - nπ/2) WITH C > 0: AT n = 20000
  // THE COSINE IS NEAR cos(100) > 0 AT x = 0.5, AND NEAR cos(100 + π) < 0
  // HALF A PERIOD AWAY
  assert.equal(hermite(20_000, 0.5), Infinity);
  assert.equal(hermite(20_000, 0.5 + Math.PI / 200), -Infinity);
  // 2x ITSELF OVERFLOWS
  assert.equal(hermite(0, 1e308), 1);
  assert.equal(hermite(2, 1e308), Infinity);
  assert.equal(hermite(3, -1e308), -Infinity);
});

void test("tends to (2x)^n at an infinite argument", () => {
  assert.equal(hermite(0, -Infinity), 1);
  assert.equal(hermite(3, -Infinity), -Infinity);
  assert.equal(hermite(4, -Infinity), Infinity);
  // THE LIMIT NEEDS NO RECURRENCE, EVEN PAST DEGREE 1e6
  assert.equal(hermite(1e300, -Infinity), Infinity);
  assert.ok(Number.isNaN(hermite(Infinity, Infinity)));
});

void test("reaches degree 1e6 without recursion and gives up past it", () => {
  // H_2k(0) = (-1)^k (2k)! / k!, BEYOND THE DOUBLE RANGE WITH k = 500000 EVEN
  assert.equal(hermite(1_000_000, 0), Infinity);
  // THE RECURRENCE WOULD TAKE 1e300 STEPS, OR NEVER END
  for (const n of [1_000_001, 1e300, Infinity])
    assert.ok(Number.isNaN(hermite(n, 0)));
});

void test("propagates NaN", () => {
  assert.ok(Number.isNaN(hermite(NaN, 0.5)));
  assert.ok(Number.isNaN(hermite(2, NaN)));
  // H_0 = 1 DOES NOT DEPEND ON x, BUT A NaN x STILL GIVES NaN
  assert.ok(Number.isNaN(hermite(0, NaN)));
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
