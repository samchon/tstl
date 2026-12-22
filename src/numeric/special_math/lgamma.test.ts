import assert from "node:assert/strict";
import { test } from "vitest";

import { assert_close } from "../../internal/test/assert_close";
import { lgamma } from "./lgamma";

/** `ln((n-1)!)` as a sum of logarithms. */
function log_factorial(n: number): number {
  let sum: number = 0;
  for (let i: number = 2; i < n; ++i) sum += Math.log(i);
  return sum;
}

void test("takes the logarithm of gamma, beyond where gamma overflows", () => {
  assert.equal(lgamma(1), 0);
  assert.equal(lgamma(2), 0);
  const tolerance = { relative: 1e-13 };
  assert_close(lgamma(10), Math.log(362880), tolerance, "lnΓ(10)");
  assert_close(lgamma(200), log_factorial(200), tolerance, "lnΓ(200)");
  assert_close(lgamma(1000), log_factorial(1000), tolerance, "lnΓ(1000)");
  assert.equal(lgamma(Infinity), Infinity);
});

void test("covers negative arguments where gamma is positive", () => {
  const tolerance = { relative: 1e-13 };
  assert_close(
    lgamma(-1.5),
    Math.log((4 * Math.sqrt(Math.PI)) / 3),
    tolerance,
    "lnΓ(-1.5)",
  );

  // Γ(1/2) = Γ(-201.5) (-201.5)(-200.5)...(-0.5), WHERE tgamma(-201.5) UNDERFLOWS
  let expected: number = 0.5 * Math.log(Math.PI);
  for (let i: number = 0; i <= 201; ++i) expected -= Math.log(201.5 - i);
  assert_close(lgamma(-201.5), expected, tolerance, "lnΓ(-201.5)");
});

void test("returns NaN where gamma is negative", () => {
  assert.ok(Number.isNaN(lgamma(-0.5)));
  assert.ok(Number.isNaN(lgamma(-200.5)));
});

void test("keeps its relative precision near the zeros at 1 and 2", () => {
  // mpmath AT 60 DIGITS, ON THE DOUBLE ARGUMENTS
  const cases: [number, number][] = [
    [2.0060118020317885, 0.002553335644777312],
    [1.0142766125610252, -0.008074202639861293],
    [0.5, 0.5723649429247001],
    [10.5, 13.940625219403763],
  ];
  for (const [x, expected] of cases)
    assert_close(lgamma(x), expected, { relative: 1e-15 }, `lnΓ(${x})`);
});

void test("stays finite at tiny arguments where gamma overflows", () => {
  // ln Γ(x) = -ln(x) - γx + O(x²), AND ln(5e-324) = -1074 ln(2)
  const tolerance = { relative: 1e-15 };
  assert_close(
    lgamma(Number.MIN_VALUE),
    1074 * Math.LN2,
    tolerance,
    "lnΓ(5e-324)",
  );
  for (const x of [1e-310, 5e-309, 1e-300, 1e-20])
    assert_close(lgamma(x), -Math.log(x), tolerance, `lnΓ(${x})`);
  assert_close(
    lgamma(1e-9),
    9 * Math.LN10 - 0.5772156649015329e-9,
    tolerance,
    "lnΓ(1e-9)",
  );
  assert.equal(lgamma(0), Infinity);
});
