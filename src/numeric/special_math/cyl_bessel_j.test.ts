import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../../exception/InvalidArgument";
import { assert_close } from "../../internal/test/assert_close";
import { bessel_series } from "../../internal/test/bessel_series";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { cyl_bessel_j } from "./cyl_bessel_j";
import { cyl_neumann } from "./cyl_neumann";

// ARGUMENTS ACROSS TEMME'S SERIES (x < 2), STEED'S METHOD AND HANKEL (x >= 1000)
const ARGUMENTS: number[] = [0.1, 1, 1.9, 2, 5, 30, 200, 5000];

void test("matches the closed forms of the half-integer orders", () => {
  for (const x of ARGUMENTS) {
    const envelope: number = Math.sqrt(2 / (Math.PI * x));
    // STEED'S METHOD LOSES O(x) ULPS, SO THE ENVELOPE SETS THE SCALE
    const tolerance = { relative: 1e-12, absolute: 1e-12 * envelope };
    assert_close(
      cyl_bessel_j(0.5, x),
      envelope * Math.sin(x),
      tolerance,
      `J(0.5, ${x})`,
    );
    assert_close(
      cyl_bessel_j(-0.5, x),
      envelope * Math.cos(x),
      tolerance,
      `J(-0.5, ${x})`,
    );
    assert_close(
      cyl_bessel_j(1.5, x),
      envelope * (Math.sin(x) / x - Math.cos(x)),
      tolerance,
      `J(1.5, ${x})`,
    );
  }
});

void test("keeps its precision at tiny arguments", () => {
  for (const x of [1e-20, 1e-100, 1e-300]) {
    const envelope: number = Math.sqrt(2 / (Math.PI * x));
    const tolerance = { relative: 1e-13 };
    assert_close(
      cyl_bessel_j(0.5, x),
      envelope * Math.sin(x),
      tolerance,
      `J(0.5, ${x})`,
    );
    assert_close(
      cyl_bessel_j(-0.5, x),
      envelope * Math.cos(x),
      tolerance,
      `J(-0.5, ${x})`,
    );
    // sin(x) / x - cos(x) = x² / 3 - O(x⁴)
    assert_close(
      cyl_bessel_j(1.5, x),
      (envelope * x * x) / 3,
      tolerance,
      `J(1.5, ${x})`,
    );
  }
});

void test("keeps its precision at a subnormal result", () => {
  // J_47(x) = (x/2)^47 / 47! (1 - x² / 192), SCALED BY 2^64 TO ROUND ONCE
  const x: number = 1e-5;
  const scale: number = 2 ** 64;
  const expected: number =
    (((Math.pow(x / 2, 47) * scale) / 2.5862324151116818e59) *
      (1 - (x * x) / 192)) /
    scale;
  const tolerance = { relative: 1e-14 };
  assert_close(cyl_bessel_j(47, x), expected, tolerance, "J(47, 1e-5)");
  assert_close(cyl_bessel_j(47, -x), -expected, tolerance, "J(47, -1e-5)");
  assert_close(cyl_bessel_j(-47, x), -expected, tolerance, "J(-47, 1e-5)");
});

void test("keeps its precision where a power of x/2 leaves the normal range", () => {
  const tolerance = { relative: 2e-15 };
  // J_1(x) = x/2 AND J_2(x) = x²/8, BOTH SUBNORMAL, UP TO O(x²) PARTS
  assert_close(cyl_bessel_j(1, 4e-308), 2e-308, tolerance, "J(1, 4e-308)");
  assert_close(
    cyl_bessel_j(2, 2.2e-154),
    (2.2e-154 * 2.2e-154) / 8,
    tolerance,
    "J(2, 2.2e-154)",
  );
  // J_-1.5(x) = -√(2/π) x^-1.5 AND J_-2.5(x) = 3√(2/π) x^-2.5, NEAR THE
  // LARGEST DOUBLE, WHERE (x/2)^v OVERFLOWS
  const root: number = Math.sqrt(2 / Math.PI);
  const x: number = 3.34965439157832e-206;
  assert_close(
    cyl_bessel_j(-1.5, x),
    -(root / x) / Math.sqrt(x),
    { relative: 5e-15 },
    `J(-1.5, ${x})`,
  );
  const y: number = 7.079457843841286e-124;
  assert_close(
    cyl_bessel_j(-2.5, y),
    (((3 * root) / y) / y) / Math.sqrt(y),
    { relative: 5e-14 },
    `J(-2.5, ${y})`,
  );
});

void test("survives a continued-fraction denominator that rounds to zero", () => {
  // NEAR x² = 4(v + 1)(v + 2) A DENOMINATOR OF THE CONTINUED FRACTION FOR
  // J'_v / J_v VANISHES; AT THIS x IT ROUNDS TO EXACTLY ZERO FOR v = 1.5
  const x: number = 5.916079783099616;
  const envelope: number = Math.sqrt(2 / (Math.PI * x));
  assert_close(
    cyl_bessel_j(1.5, x),
    envelope * (Math.sin(x) / x - Math.cos(x)),
    { relative: 1e-13 },
    `J(1.5, ${x})`,
  );
});

void test("survives a downward recurrence that ends at zero", () => {
  // J_(-1/2) VANISHES AT π/2; AT THIS ROUNDING OF IT THE UNNORMALIZED
  // RECURRENCE FROM v = 3.5 DOWN TO -1/2 ENDS AT EXACTLY ZERO
  const x: number = 1.570796326794897;
  const envelope: number = Math.sqrt(2 / (Math.PI * x));
  assert_close(
    cyl_bessel_j(3.5, x),
    envelope *
      ((15 / x ** 3 - 6 / x) * Math.sin(x) - (15 / x ** 2 - 1) * Math.cos(x)),
    { relative: 1e-12 },
    `J(3.5, ${x})`,
  );
});

void test("matches published values at integer orders", () => {
  const tolerance = { relative: 1e-13 };
  assert_close(cyl_bessel_j(0, 1), 0.7651976865579666, tolerance, "J(0, 1)");
  assert_close(cyl_bessel_j(1, 1), 0.44005058574493355, tolerance, "J(1, 1)");
  assert_close(cyl_bessel_j(-2, 1), cyl_bessel_j(2, 1), tolerance, "J(-2, 1)");
  assert_close(cyl_bessel_j(-3, 1), -cyl_bessel_j(3, 1), tolerance, "J(-3, 1)");
  assert_close(cyl_bessel_j(3, -2), -cyl_bessel_j(3, 2), tolerance, "J(3, -2)");
});

void test("satisfies the Wronskian with the Neumann function", () => {
  for (const v of [0, 1, 2.5, 7, 30])
    for (const x of [0.01, 0.5, 1.9, 2, 10, 45, 300, 3000]) {
      // J_v Y_(v+1) - J_(v+1) Y_v = -2 / (πx)
      const wronskian: number =
        cyl_bessel_j(v, x) * cyl_neumann(v + 1, x) -
        cyl_bessel_j(v + 1, x) * cyl_neumann(v, x);
      assert_close(
        wronskian,
        -2 / (Math.PI * x),
        { relative: 1e-12 },
        `W(${v}, ${x})`,
      );
    }
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("cyl_bessel_j"))
    assert_close(
      cyl_bessel_j(args[0], args[1]),
      expected,
      special_math_fixture.TOLERANCE,
      `J(${args})`,
    );
});

void test("takes one at zero and rejects what has no real value", () => {
  assert.equal(cyl_bessel_j(0, 0), 1);
  assert.equal(cyl_bessel_j(2, Infinity), 0);
  assert.ok(Number.isNaN(cyl_bessel_j(NaN, 1)));
  assert.ok(Number.isNaN(cyl_bessel_j(1, NaN)));
  assert.throws(() => cyl_bessel_j(1, 0), InvalidArgument);
  assert.throws(() => cyl_bessel_j(0.5, -1), InvalidArgument);
});

void test("rescales the recurrence of a large order at a small argument", () => {
  // J_140(1) IS NEAR 1e-283, FAR BELOW THE 1e-250 RESCALING THRESHOLD
  const [log_leading, sum] = bessel_series(140, 1, -1);
  assert_close(
    cyl_bessel_j(140, 1),
    Math.exp(log_leading) * sum,
    { relative: 1e-12 },
    "J(140, 1)",
  );
});

void test("vanishes at an infinite order and gives up on an order out of reach", () => {
  assert.equal(cyl_bessel_j(Infinity, 2.5), 0);
  // THE RECURRENCES WOULD TAKE 1e300 STEPS; AT -Infinity J HAS NO LIMIT
  assert.ok(Number.isNaN(cyl_bessel_j(1e300, 2.5)));
  assert.ok(Number.isNaN(cyl_bessel_j(-Infinity, 2.5)));
});

void test("follows the power series where its leading term leaves the double range", () => {
  // J_v(x) ~ (x/2)^v / Γ(v + 1), WITH Γ(v + 1) > 0 FOR BOTH ORDERS
  assert.equal(cyl_bessel_j(-20.5, 1e-300), Infinity);
  assert.equal(cyl_bessel_j(-20.25, 1e-300), Infinity);
  // sqrt(2 / (πx)) sin(x) ~ sqrt(2x / π), AND cos(x) ~ 1
  const tolerance = { relative: 1e-13 };
  assert_close(
    cyl_bessel_j(0.5, Number.MIN_VALUE),
    Math.sqrt(2 / Math.PI) * Math.sqrt(Number.MIN_VALUE),
    tolerance,
    "J(0.5, MIN_VALUE)",
  );
  assert_close(
    cyl_bessel_j(-0.5, 1e-310),
    Math.sqrt(2 / Math.PI) / Math.sqrt(1e-310),
    tolerance,
    "J(-0.5, 1e-310)",
  );
});

void test("keeps the phase of the asymptotic expansion at a huge argument", () => {
  for (const x of [1e5, 1e6, 1e15, 1e300]) {
    const envelope: number = Math.sqrt(2 / (Math.PI * x));
    const tolerance = { relative: 1e-13, absolute: 1e-13 * envelope };
    assert_close(
      cyl_bessel_j(0.5, x),
      envelope * Math.sin(x),
      tolerance,
      `J(0.5, ${x})`,
    );
    assert_close(
      cyl_bessel_j(-0.5, x),
      envelope * Math.cos(x),
      tolerance,
      `J(-0.5, ${x})`,
    );
  }
});

void test("propagates NaN alongside an infinite argument", () => {
  assert.ok(Number.isNaN(cyl_bessel_j(NaN, Infinity)));
  assert.ok(Number.isNaN(cyl_bessel_j(Infinity, NaN)));
});
