import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../../exception/InvalidArgument";
import { assert_close } from "../../internal/test/assert_close";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { cyl_bessel_k } from "./cyl_bessel_k";

void test("matches the closed forms of the half-integer orders", () => {
  for (const x of [0.1, 1, 1.9, 2, 5, 30, 200, 700]) {
    const envelope: number = Math.sqrt(Math.PI / (2 * x)) * Math.exp(-x);
    const tolerance = { relative: 1e-13 };
    assert_close(cyl_bessel_k(0.5, x), envelope, tolerance, `K(0.5, ${x})`);
    assert_close(cyl_bessel_k(-0.5, x), envelope, tolerance, `K(-0.5, ${x})`);
    assert_close(
      cyl_bessel_k(1.5, x),
      envelope * (1 + 1 / x),
      tolerance,
      `K(1.5, ${x})`,
    );
  }
});

void test("keeps its precision at tiny arguments", () => {
  for (const x of [1e-20, 1e-100, 1e-300]) {
    const tolerance = { relative: 1e-13 };
    assert_close(
      cyl_bessel_k(0.5, x),
      Math.sqrt(Math.PI / (2 * x)),
      tolerance,
      `K(0.5, ${x})`,
    );
    // K_1(x) = 1 / x + O(x log x)
    assert_close(cyl_bessel_k(1, x), 1 / x, tolerance, `K(1, ${x})`);
  }
});

void test("keeps its precision at a fractional order near the least normal", () => {
  // K_v(x) = Γ(v) (2/x)^v / 2 (1 + O(x^2v)) FOR 0 < v < 1
  const cases: [number, number, number][] = [
    [0.9, 2.2250738585072014e-308, 1.0686287021193193],
    [0.1, 1e-290, 9.513507698668732],
  ];
  const tolerance = { relative: 5e-15 };
  for (const [v, x, gamma] of cases) {
    const expected: number = (gamma * Math.pow(2 / x, v)) / 2;
    assert_close(cyl_bessel_k(v, x), expected, tolerance, `K(${v}, ${x})`);
    assert_close(cyl_bessel_k(-v, x), expected, tolerance, `K(${-v}, ${x})`);
  }
  // A SUBNORMAL x WHOSE HALF ROUNDS: K_0.5(x) = √(π/2x) e^-x
  const odd: number = 2.1134890398365915e-308;
  assert_close(
    cyl_bessel_k(0.5, odd),
    Math.sqrt(Math.PI / 2) / Math.sqrt(odd),
    { relative: 1e-14 },
    `K(0.5, ${odd})`,
  );
});

void test("matches published values at integer orders", () => {
  const tolerance = { relative: 1e-13 };
  assert_close(cyl_bessel_k(0, 1), 0.42102443824070834, tolerance, "K(0, 1)");
  assert_close(cyl_bessel_k(1, 1), 0.6019072301972346, tolerance, "K(1, 1)");
  assert_close(cyl_bessel_k(-1, 1), 0.6019072301972346, tolerance, "K(-1, 1)");
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("cyl_bessel_k"))
    assert_close(
      cyl_bessel_k(args[0], args[1]),
      expected,
      special_math_fixture.TOLERANCE,
      `K(${args})`,
    );
});

void test("requires a positive argument", () => {
  assert.equal(cyl_bessel_k(1, Infinity), 0);
  assert.ok(Number.isNaN(cyl_bessel_k(NaN, 1)));
  assert.ok(Number.isNaN(cyl_bessel_k(1, NaN)));
  assert.throws(() => cyl_bessel_k(1, 0), InvalidArgument);
});

void test("diverges at an infinite order and gives up on an order out of reach", () => {
  assert.equal(cyl_bessel_k(Infinity, 2.5), Infinity);
  assert.equal(cyl_bessel_k(-Infinity, 2.5), Infinity);
  // THE RECURRENCES WOULD TAKE 1e300 STEPS
  assert.ok(Number.isNaN(cyl_bessel_k(1e300, 2.5)));
});

void test("follows the leading term where it leaves the double range", () => {
  // K_v(x) ~ Γ(v) (2/x)^v / 2 FOR v > 0, AND K_(-v) = K_v
  assert.equal(cyl_bessel_k(1, Number.MIN_VALUE), Infinity);
  assert.equal(cyl_bessel_k(20, 1e-300), Infinity);
  assert.equal(cyl_bessel_k(-20.25, 1e-300), Infinity);

  const tolerance = { relative: 1e-13 };
  // K_0(x) = -ln(x/2) - γ + O(x² ln x)
  assert_close(
    cyl_bessel_k(0, Number.MIN_VALUE),
    Math.LN2 - Math.log(Number.MIN_VALUE) - 0.5772156649015329,
    tolerance,
    "K(0, MIN_VALUE)",
  );
  // K_1(x) = 1 / x + O(x ln x), NEAR THE TOP OF THE DOUBLE RANGE
  assert_close(cyl_bessel_k(1, 1e-308), 1e308, tolerance, "K(1, 1e-308)");
  for (const v of [0.5, -0.5])
    assert_close(
      cyl_bessel_k(v, Number.MIN_VALUE),
      Math.sqrt(Math.PI / 2) / Math.sqrt(Number.MIN_VALUE),
      tolerance,
      `K(${v}, MIN_VALUE)`,
    );
});

void test("underflows at a huge argument", () => {
  // K_v(x) ~ sqrt(π / (2x)) e^(-x) FOR x MUCH LARGER THAN v²
  for (const v of [0, 0.5, -20.25])
    assert.equal(cyl_bessel_k(v, Number.MAX_VALUE), 0);
});

void test("propagates NaN alongside an infinite argument", () => {
  assert.ok(Number.isNaN(cyl_bessel_k(NaN, Infinity)));
  assert.ok(Number.isNaN(cyl_bessel_k(Infinity, NaN)));
  assert.ok(Number.isNaN(cyl_bessel_k(-Infinity, NaN)));
  assert.ok(Number.isNaN(cyl_bessel_k(Infinity, Infinity)));
});
