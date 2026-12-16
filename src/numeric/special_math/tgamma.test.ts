import assert from "node:assert/strict";
import { test } from "vitest";

import { assert_close } from "../../internal/test/assert_close";
import { tgamma } from "./tgamma";

void test("returns factorials exactly at the small integers", () => {
  assert.equal(tgamma(1), 1);
  assert.equal(tgamma(5), 24);
  assert.equal(tgamma(23), 1124000727777607680000);
});

void test("matches the half-integer closed forms", () => {
  const root: number = Math.sqrt(Math.PI);
  const tolerance = { relative: 1e-14 };
  assert_close(tgamma(0.5), root, tolerance, "Γ(0.5)");
  assert_close(tgamma(1.5), root / 2, tolerance, "Γ(1.5)");
  assert_close(tgamma(-0.5), -2 * root, tolerance, "Γ(-0.5)");
  assert_close(tgamma(-1.5), (4 * root) / 3, tolerance, "Γ(-1.5)");
});

void test("satisfies Γ(x + 1) = x Γ(x) up to the overflow point", () => {
  for (const x of [0.1, 2.7, 33.3, 100.5, 170.4, -3.7, -40.2])
    assert_close(
      tgamma(x + 1),
      x * tgamma(x),
      { relative: 1e-13 },
      `Γ(${x} + 1)`,
    );

  // 169! BY EXACT PRODUCT FROM 22!
  let factorial: number = 1124000727777607680000;
  for (let i: number = 23; i <= 169; ++i) factorial *= i;
  assert_close(tgamma(170), factorial, { relative: 1e-13 }, "Γ(170)");
});

void test("diverges at the poles and past the overflow point", () => {
  assert.equal(tgamma(0), Infinity);
  assert.equal(tgamma(-0), -Infinity);
  assert.ok(Number.isNaN(tgamma(-1)));
  assert.ok(Number.isNaN(tgamma(-200)));
  assert.equal(tgamma(171.7), Infinity);
  assert.equal(tgamma(-181.5), 0);
  assert.equal(tgamma(-180.5), -0);
});

void test("propagates NaN", () => {
  assert.ok(Number.isNaN(tgamma(NaN)));
});

void test("keeps the subnormal values where Γ(1 - x) overflows", () => {
  // Γ(-171.5) = π / Γ(172.5), WITH STIRLING'S SERIES FOR ln Γ(172.5)
  const x: number = 172.5;
  const log_gamma: number =
    (x - 0.5) * Math.log(x) -
    x +
    0.5 * Math.log(2 * Math.PI) +
    1 / (12 * x) -
    1 / (360 * x ** 3) +
    1 / (1260 * x ** 5);
  assert_close(
    tgamma(-171.5),
    Math.exp(Math.log(Math.PI) - log_gamma),
    { relative: 1e-12 },
    "G(-171.5)",
  );
  // |Γ(-177.5)| IS NEAR 6.7e-324, WHICH ROUNDS TO THE SMALLEST SUBNORMAL
  assert.equal(tgamma(-177.5), Number.MIN_VALUE);
});

void test("stays finite where the descending product overflows first", () => {
  // STIRLING'S SERIES; ITS TRUNCATION ERROR IS FAR BELOW 1e-15 AT x = 171.61
  const x: number = 171.61;
  const log_gamma: number =
    (x - 0.5) * Math.log(x) -
    x +
    0.5 * Math.log(2 * Math.PI) +
    1 / (12 * x) -
    1 / (360 * x ** 3) +
    1 / (1260 * x ** 5);
  assert_close(
    tgamma(x),
    Math.exp(log_gamma),
    { relative: 1e-12 },
    "G(171.61)",
  );
});

void test("keeps a few ulps next to the overflow point and the pole", () => {
  // mpmath AT 60 DIGITS
  assert_close(
    tgamma(171.62),
    1.7576826789978127e308,
    { relative: 1e-15 },
    "Γ(171.62)",
  );
  // Γ(x) = 1/x - γ + O(x)
  assert.equal(tgamma(1e-20), 1e20);
  assert.equal(tgamma(1e-310), Infinity);
  assert.equal(tgamma(-1e-310), -Infinity);
});
