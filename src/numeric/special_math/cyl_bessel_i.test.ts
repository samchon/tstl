import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../../exception/InvalidArgument";
import { assert_close } from "../../internal/test/assert_close";
import { bessel_series } from "../../internal/test/bessel_series";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { cyl_bessel_i } from "./cyl_bessel_i";
import { cyl_bessel_k } from "./cyl_bessel_k";

void test("matches the closed forms of the half-integer orders", () => {
  for (const x of [0.1, 1, 1.9, 2, 5, 30, 200, 700]) {
    const envelope: number = Math.sqrt(2 / (Math.PI * x));
    const tolerance = { relative: 1e-13 };
    assert_close(
      cyl_bessel_i(0.5, x),
      envelope * Math.sinh(x),
      tolerance,
      `I(0.5, ${x})`,
    );
    assert_close(
      cyl_bessel_i(-0.5, x),
      envelope * Math.cosh(x),
      tolerance,
      `I(-0.5, ${x})`,
    );
  }
});

void test("keeps its precision at tiny arguments", () => {
  for (const x of [1e-20, 1e-100, 1e-300]) {
    const envelope: number = Math.sqrt(2 / (Math.PI * x));
    const tolerance = { relative: 1e-13 };
    assert_close(
      cyl_bessel_i(0.5, x),
      envelope * Math.sinh(x),
      tolerance,
      `I(0.5, ${x})`,
    );
    assert_close(
      cyl_bessel_i(-0.5, x),
      envelope * Math.cosh(x),
      tolerance,
      `I(-0.5, ${x})`,
    );
  }
});

void test("keeps its precision at a subnormal result", () => {
  // I_47(x) = (x/2)^47 / 47! (1 + x² / 192), SCALED BY 2^64 TO ROUND ONCE
  const x: number = 1e-5;
  const scale: number = 2 ** 64;
  const expected: number =
    (((Math.pow(x / 2, 47) * scale) / 2.5862324151116818e59) *
      (1 + (x * x) / 192)) /
    scale;
  const tolerance = { relative: 1e-14 };
  assert_close(cyl_bessel_i(47, x), expected, tolerance, "I(47, 1e-5)");
  assert_close(cyl_bessel_i(47, -x), -expected, tolerance, "I(47, -1e-5)");
  assert_close(cyl_bessel_i(-47, x), expected, tolerance, "I(-47, 1e-5)");
});

void test("matches published values at integer orders", () => {
  const tolerance = { relative: 1e-13 };
  assert_close(cyl_bessel_i(0, 1), 1.2660658777520084, tolerance, "I(0, 1)");
  assert_close(cyl_bessel_i(1, 1), 0.5651591039924851, tolerance, "I(1, 1)");
  assert_close(cyl_bessel_i(-2, 1), cyl_bessel_i(2, 1), tolerance, "I(-2, 1)");
  assert_close(cyl_bessel_i(1, -1), -0.5651591039924851, tolerance, "I(1, -1)");
  assert_close(
    cyl_bessel_i(-10, -0.5),
    cyl_bessel_i(10, 0.5),
    tolerance,
    "I(-10, -0.5)",
  );
});

void test("satisfies the Wronskian with the modified function of the second kind", () => {
  for (const v of [0, 1, 2.5, 7, 30])
    for (const x of [0.01, 0.5, 1.9, 2, 10, 45, 300, 700]) {
      // I_v K_(v+1) + I_(v+1) K_v = 1 / x
      const wronskian: number =
        cyl_bessel_i(v, x) * cyl_bessel_k(v + 1, x) +
        cyl_bessel_i(v + 1, x) * cyl_bessel_k(v, x);
      assert_close(wronskian, 1 / x, { relative: 1e-12 }, `W(${v}, ${x})`);
    }
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("cyl_bessel_i"))
    assert_close(
      cyl_bessel_i(args[0], args[1]),
      expected,
      special_math_fixture.TOLERANCE,
      `I(${args})`,
    );
});

void test("rejects a fractional order of a negative argument", () => {
  assert.equal(cyl_bessel_i(2, Infinity), Infinity);
  assert.ok(Number.isNaN(cyl_bessel_i(1, NaN)));
  assert.ok(Number.isNaN(cyl_bessel_i(NaN, 1)));
  assert.throws(() => cyl_bessel_i(0.5, -1), InvalidArgument);
});

void test("rescales the recurrence of a large order at a small argument", () => {
  // I_140(1) IS NEAR 1e-283, FAR BELOW THE 1e-250 RESCALING THRESHOLD
  const [log_leading, sum] = bessel_series(140, 1, 1);
  assert_close(
    cyl_bessel_i(140, 1),
    Math.exp(log_leading) * sum,
    { relative: 1e-12 },
    "I(140, 1)",
  );
});

void test("vanishes at an infinite order and gives up on an order out of reach", () => {
  assert.equal(cyl_bessel_i(Infinity, 2.5), 0);
  // THE POWER SERIES TAKES x < v/4 BEFORE ANY RECURRENCE, AND UNDERFLOWS
  assert.equal(cyl_bessel_i(1e300, 2.5), 0);
  // THE REFLECTION NEEDS K, WHOSE RECURRENCE WOULD TAKE 3e9 STEPS; AT
  // -Infinity I HAS NO LIMIT
  assert.ok(Number.isNaN(cyl_bessel_i(-3e9 - 0.5, 2.5)));
  assert.ok(Number.isNaN(cyl_bessel_i(-Infinity, 2.5)));
});

void test("follows the power series where its leading term leaves the double range", () => {
  // I_(-v) = I_v + (2/π) sin(vπ) K_v, WITH sin(20.5π) = 1
  assert.equal(cyl_bessel_i(-20.5, 1e-300), Infinity);
  // sqrt(2 / (πx)) sinh(x) ~ sqrt(2x / π), AND cosh(x) ~ 1
  const tolerance = { relative: 1e-13 };
  assert_close(
    cyl_bessel_i(0.5, Number.MIN_VALUE),
    Math.sqrt(2 / Math.PI) * Math.sqrt(Number.MIN_VALUE),
    tolerance,
    "I(0.5, MIN_VALUE)",
  );
  assert_close(
    cyl_bessel_i(-0.5, 1e-310),
    Math.sqrt(2 / Math.PI) / Math.sqrt(1e-310),
    tolerance,
    "I(-0.5, 1e-310)",
  );
});

void test("overflows at a huge argument", () => {
  // I_v(x) ~ e^x / sqrt(2πx) FOR x MUCH LARGER THAN v²
  for (const v of [0, 1, -20.25])
    for (const x of [1e300, Number.MAX_VALUE])
      assert.equal(cyl_bessel_i(v, x), Infinity);
});

void test("propagates NaN alongside an infinite argument", () => {
  assert.ok(Number.isNaN(cyl_bessel_i(NaN, Infinity)));
  assert.ok(Number.isNaN(cyl_bessel_i(Infinity, NaN)));
});

void test("takes the power series before the recurrence where x is small beside n", () => {
  // AS BOOST'S cyl_bessel_i_imp_final: THE SERIES, WHICH UNDERFLOWS HERE,
  // NEEDS NO RECURRENCE OVER THE ORDER THAT WOULD REFUSE 3e9 STEPS
  for (const n of [3e9, -3e9]) assert.equal(cyl_bessel_i(n, 5), 0, `I(${n}, 5)`);
});

void test("returns NaN at a NaN argument without iterating", () => {
  // A NaN x PASSES EVERY RANGE TEST, AND THE SERIES AND CONTINUED FRACTIONS
  // WOULD RUN TO THEIR LIMITS: 100 CALLS TOOK 4 s BEFORE THE GUARD
  const start: number = performance.now();
  for (let i: number = 0; i < 100; ++i)
    assert.ok(Number.isNaN(cyl_bessel_i(2.5, NaN)));
  assert.ok(performance.now() - start < 1000);
});

void test("carries e^x K where e^-x leaves the double range", () => {
  // mpmath AT 60 DIGITS, ON THE DOUBLE ARGUMENTS
  const cases: [number, number, number][] = [
    [1000, 746, 7.933367327865218e60],
    [1000, 500, 4.674525236594426e-144],
    [-1000.25, 746, 6.020971267397482e60],
  ];
  for (const [v, x, expected] of cases)
    assert_close(
      cyl_bessel_i(v, x),
      expected,
      { relative: 3e-15 },
      `I(${v}, ${x})`,
    );
  assert.equal(cyl_bessel_i(1e5, 1e5), Infinity);
});

void test("follows the power series of a large order", () => {
  // mpmath AT 60 DIGITS. FROM v = 170 THE PREFIX (x/2)^v / Γ(v+1) COMES FROM
  // exp(v ln(x/2) - lnΓ(v+1)), WHICH LOSES ABOUT |v ln(x/2) - lnΓ(v+1)| = 536
  // UNITS IN THE LAST PLACE HERE
  assert_close(
    cyl_bessel_i(200, 10),
    8.935365817380948e-236,
    { relative: 1e-13 },
    "I(200, 10)",
  );
  assert.equal(cyl_bessel_i(1000, 1.5), 0);
});

void test("overflows through the reflection", () => {
  // I_(-v) = I_v + (2/π) sin(vπ) K_v, WHERE K_v OVERFLOWS OR I_v DOES
  assert.equal(cyl_bessel_i(-200.5, 1.5), Infinity);
  assert.equal(cyl_bessel_i(-0.5, 800), Infinity);
});

void test("keeps its precision at a subnormal argument whose half rounds", () => {
  // I_-1/2(x) = √(2/πx) cosh(x) AND I_1/2(x) = √(2/πx) sinh(x)
  const x: number = 1.5e-323;
  const tolerance = { relative: 1e-15 };
  assert_close(
    cyl_bessel_i(-0.5, x),
    Math.sqrt(2 / Math.PI) / Math.sqrt(x),
    tolerance,
    `I(-0.5, ${x})`,
  );
  assert_close(
    cyl_bessel_i(0.5, x),
    Math.sqrt(2 / Math.PI) * Math.sqrt(x),
    tolerance,
    `I(0.5, ${x})`,
  );
});

void test("sums the series past the pole of an order next to a negative integer", () => {
  // THE TERM WITH THE LEAST DENOMINATOR k(k + v) OUTGROWS THE ONES BEFORE IT;
  // THE VALUE BY mpmath AT 60 DIGITS
  assert_close(
    cyl_bessel_i(-10.000000000000002, 0.78),
    7.786039356e-6,
    { relative: 1e-9 },
    "I(-10.000000000000002, 0.78)",
  );
});

void test("keeps the power and gamma in the series while gamma is finite", () => {
  // Γ(171.3) IS FINITE; THE VALUE BY mpmath AT 60 DIGITS
  assert_close(
    cyl_bessel_i(170.3, 2),
    2.965658847110027e-308,
    { relative: 1e-15 },
    "I(170.3, 2)",
  );
});

void test("takes its limits at zero", () => {
  // I_v(x) ~ (x/2)^v / Γ(v + 1), AND I_(-n) = ±I_n FOR AN INTEGER n
  assert.equal(cyl_bessel_i(0, 0), 1);
  for (const v of [0.5, 1, Infinity, -1, -2])
    assert.equal(cyl_bessel_i(v, 0), 0, `I(${v}, 0)`);
  // Γ(1/2) AND Γ(-3/2) ARE POSITIVE, Γ(-1/2) IS NEGATIVE
  assert.equal(cyl_bessel_i(-0.5, 0), Infinity);
  assert.equal(cyl_bessel_i(-1.5, 0), -Infinity);
  assert.equal(cyl_bessel_i(-2.5, 0), Infinity);
  assert.ok(Number.isNaN(cyl_bessel_i(-Infinity, 0)));
});

void test("propagates NaN outside the positive arguments", () => {
  for (const x of [0, -1])
    assert.ok(Number.isNaN(cyl_bessel_i(NaN, x)), `I(NaN, ${x})`);
});
