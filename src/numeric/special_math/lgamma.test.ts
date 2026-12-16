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
  assert.equal(lgamma(1.79e308), Infinity);
  assert.ok(Number.isNaN(lgamma(Infinity)));
  assert.ok(Number.isNaN(lgamma(-Infinity)));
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
  assert.ok(Number.isNaN(lgamma(-0)));
});

void test("follows tgamma where it underflows to -0 or a pole zero", () => {
  // tgamma(x) IS -0 THERE, OR A ZERO AT THE POLES PAST LANCZOS_OVERFLOW
  assert.equal(lgamma(-200.5), -Infinity);
  assert.equal(lgamma(-142), -Infinity);
  assert.equal(lgamma(-200), -Infinity);
  assert.equal(lgamma(-737), -Infinity);
  assert.ok(Number.isNaN(lgamma(-738)));
});
