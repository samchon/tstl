import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../../exception/InvalidArgument";
import { assert_close } from "../../internal/test/assert_close";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { assoc_legendre } from "./assoc_legendre";

void test("matches the expanded functions, with the Condon-Shortley phase", () => {
  const tolerance = { relative: 1e-15 };
  // P_3^1(x) = -(3/2)(5x² - 1)√(1 - x²), P_2^2(x) = 3(1 - x²)
  assert_close(
    assoc_legendre(3, 1, 0.5),
    -1.5 * (5 * 0.25 - 1) * Math.sqrt(0.75),
    tolerance,
    "P_3^1(0.5)",
  );
  assert_close(assoc_legendre(2, 2, 0.5), 2.25, tolerance, "P_2^2(0.5)");
});

void test("vanishes at the poles and above the degree", () => {
  // EITHER SIGN OF ZERO
  assert.ok(assoc_legendre(2, 1, 1) === 0);
  assert.ok(assoc_legendre(2, 1, -1) === 0);
  assert.ok(assoc_legendre(1, 2, 0.5) === 0);
});

void test("overflows to Infinity of the true sign", () => {
  // P_300^300(x) = 599!! (1 - x²)^150 IS BEYOND THE DOUBLE RANGE, AND
  // P_302^300 = (601/2) (603 x² - 1) P_300^300 TAKES THE SIGN OF 603 x² - 1
  assert.equal(assoc_legendre(302, 300, 0.5), Infinity);
  assert.equal(assoc_legendre(302, 300, 0.01), -Infinity);
});

void test("reaches degree 1e6 without recursion and gives up past it", () => {
  assert.equal(assoc_legendre(1_000_000, 0, 1), 1);
  // THE RECURRENCE WOULD TAKE 1e300 STEPS, OR NEVER END
  for (const n of [1_000_001, 1e300, Infinity])
    assert.ok(Number.isNaN(assoc_legendre(n, 0, 1)));
});

void test("propagates NaN", () => {
  assert.ok(Number.isNaN(assoc_legendre(NaN, 0, 0.5)));
  assert.ok(Number.isNaN(assoc_legendre(2, NaN, 0.5)));
  assert.ok(Number.isNaN(assoc_legendre(2, 1, NaN)));
  assert.ok(Number.isNaN(assoc_legendre(0, NaN, 0.5)));
  assert.ok(Number.isNaN(assoc_legendre(1, 1_000_000, NaN)));
});

void test("keeps a large degree finite", () => {
  assert.equal(assoc_legendre(100000, 0, 0.5), -0.0019171627205303101);
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("assoc_legendre"))
    assert_close(
      assoc_legendre(args[0], args[1], args[2]),
      expected,
      special_math_fixture.TOLERANCE,
      `P(${args})`,
    );
});

void test("rejects negative indices and arguments outside [-1, 1]", () => {
  assert.throws(() => assoc_legendre(-1, 0, 0), InvalidArgument);
  assert.throws(() => assoc_legendre(1, -1, 0), InvalidArgument);
  assert.throws(() => assoc_legendre(1, 0, 1.5), InvalidArgument);
});

void test("keeps the odd zeros at x = 0 after the diagonal overflows", () => {
  // (2m - 1)!! OVERFLOWS FOR m = 200, YET P_n^m(0) = 0, OF EITHER SIGN, WHEN
  // n - m IS ODD
  assert.ok(assoc_legendre(201, 200, 0) === 0);
  assert.ok(assoc_legendre(203, 200, 0) === 0);
});
