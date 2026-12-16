import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../../exception/InvalidArgument";
import { assert_close } from "../../internal/test/assert_close";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { assoc_laguerre } from "./assoc_laguerre";

void test("matches the expanded polynomials", () => {
  assert.equal(assoc_laguerre(0, 3, 2), 1);
  assert.equal(assoc_laguerre(1, 3, 2), 2);
  // L_2^(1)(x) = x²/2 - 3x + 3; L_n^(m)(0) = C(n + m, n)
  assert.equal(assoc_laguerre(2, 1, 1), 0.5);
  assert.equal(assoc_laguerre(3, 2, 0), 10);
});

void test("overflows to the infinity of its sign", () => {
  // THE RECURRENCE RESCALES ITS TERMS, SO L_4 NEVER TAKES ∞ - ∞
  assert.equal(assoc_laguerre(3, 0, 1e200), -Infinity);
  assert.equal(assoc_laguerre(4, 0, 1e200), Infinity);
  assert.equal(assoc_laguerre(1000, 0, -1000), Infinity);
  // m + x OVERFLOWS, BUT m AND x ARE FINITE
  assert.equal(assoc_laguerre(3, 1e308, 9e307), Infinity);
});

void test("meets ∞ - ∞ at an infinite argument or order", () => {
  assert.equal(assoc_laguerre(2, 1, Infinity), Infinity);
  assert.ok(Number.isNaN(assoc_laguerre(3, 1, Infinity)));
  assert.ok(Number.isNaN(assoc_laguerre(3, 1, -Infinity)));
  assert.equal(assoc_laguerre(0, Infinity, 0.5), 1);
  assert.equal(assoc_laguerre(1, Infinity, 0.5), Infinity);
  assert.ok(Number.isNaN(assoc_laguerre(2, Infinity, 0.5)));
});

void test("keeps a finite result where the terms overflow", () => {
  assert.equal(assoc_laguerre(100000, 0, 0.5), 0.04594378351632991);
  // FINITE, THOUGH EARLIER TERMS OF THE RECURRENCE OVERFLOW
  assert.equal(assoc_laguerre(7500, 100, -4), 9.908949251658615e305);
  assert.equal(assoc_laguerre(100000, 1_000_000, 0.5), Infinity);
  assert.ok(Number.isNaN(assoc_laguerre(100000, 0, Infinity)));
  assert.ok(Number.isNaN(assoc_laguerre(100000, NaN, Infinity)));
});

void test("reaches degree 1e6 without recursion and gives up past it", () => {
  assert.equal(assoc_laguerre(1_000_000, 0, 0), 1);
  // THE RECURRENCE WOULD TAKE 1e300 STEPS, OR NEVER END
  for (const n of [1_000_001, 1e300, Infinity])
    assert.ok(Number.isNaN(assoc_laguerre(n, 0, 0)));
});

void test("propagates NaN", () => {
  assert.ok(Number.isNaN(assoc_laguerre(NaN, 1, 0.5)));
  assert.ok(Number.isNaN(assoc_laguerre(2, NaN, 0.5)));
  assert.ok(Number.isNaN(assoc_laguerre(2, 1, NaN)));
  assert.ok(Number.isNaN(assoc_laguerre(1, NaN, Infinity)));
  assert.equal(assoc_laguerre(0, NaN, 0.5), 1);
  assert.equal(assoc_laguerre(0, 1, NaN), 1);
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("assoc_laguerre"))
    assert_close(
      assoc_laguerre(args[0], args[1], args[2]),
      expected,
      special_math_fixture.TOLERANCE,
      `L(${args})`,
    );
});

void test("rejects a negative degree or order", () => {
  assert.throws(() => assoc_laguerre(-1, 0, 0), InvalidArgument);
  assert.throws(() => assoc_laguerre(0, -1, 0), InvalidArgument);
});
