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

void test("rejects a fractional order of a negative argument", () => {
  assert.equal(cyl_bessel_j(2, Infinity), 0);
  assert.ok(Number.isNaN(cyl_bessel_j(NaN, 1)));
  assert.ok(Number.isNaN(cyl_bessel_j(1, NaN)));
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

void test("matches reference values where the recurrences run long", () => {
  // mpmath AT 60 DIGITS, ON THE DOUBLE ARGUMENTS. NEAR A ZERO THE RELATIVE
  // ERROR IS UNBOUNDED, SO THE ENVELOPE √(2/πx) SETS THE SCALE
  const cases: [number, number, number][] = [
    [553, 1.2e6, -6.447936985881957e-4],
    [1000, 1e6, 6.38565605498111e-4],
    [20.5, 200, -6.23451457532458e-4],
  ];
  for (const [v, x, expected] of cases)
    assert_close(
      cyl_bessel_j(v, x),
      expected,
      {
        relative: 2e-15,
        absolute: 2e-16 * Math.sqrt(2 / (Math.PI * x)),
      },
      `J(${v}, ${x})`,
    );
  // FROM v = x ON, J_v HAS NO ZERO, SO THE RELATIVE ERROR HOLDS ALONE
  assert_close(
    cyl_bessel_j(200, 150),
    8.057702198396854e-14,
    { relative: 2e-15 },
    "J(200, 150)",
  );
  // Γ(181) OVERFLOWS, SO THE SERIES PREFIX exp(v ln(x/2) - ln Γ(v+1)) LOSES
  // ABOUT 342 ULPS, AS IN BOOST'S FORMULA IN DOUBLE
  assert_close(
    cyl_bessel_j(180, 20),
    2.8623399364591777e-150,
    { relative: 1e-13 },
    "J(180, 20)",
  );
});

void test("leaves the double range with the sign of the limit", () => {
  assert.equal(cyl_bessel_j(2000, 200), 0);
  assert.equal(cyl_bessel_j(200, 1.5), 0);
  assert.equal(cyl_bessel_j(2000, 1.5), 0);
  // J_(-v) = cos(vπ) J_v - sin(vπ) Y_v, WHERE Y_v OVERFLOWS TO -Infinity
  for (const [v, x] of [
    [200.5, 1.5],
    [200.25, 1.5],
    [1000.25, 200],
    [2000.25, 200],
  ])
    assert.equal(cyl_bessel_j(-v, x), Infinity, `J(${-v}, ${x})`);
});

void test("keeps its precision at a subnormal argument whose half rounds", () => {
  // J_-1/2(x) = √(2/πx) cos(x) AND J_1/2(x) = √(2/πx) sin(x)
  const x: number = 1.5e-323;
  const tolerance = { relative: 1e-15 };
  assert_close(
    cyl_bessel_j(-0.5, x),
    Math.sqrt(2 / Math.PI) / Math.sqrt(x),
    tolerance,
    `J(-0.5, ${x})`,
  );
  assert_close(
    cyl_bessel_j(0.5, x),
    Math.sqrt(2 / Math.PI) * Math.sqrt(x),
    tolerance,
    `J(0.5, ${x})`,
  );
});

void test("survives a continued-fraction numerator that rounds to zero", () => {
  // NEAR x² = 4(v + 2)(v + 3) A NUMERATOR OF THE CONTINUED FRACTION FOR
  // J_(v+1) / J_v VANISHES; AT THIS x IT ROUNDS TO EXACTLY ZERO FOR v = 1.5.
  // THE VALUE BY mpmath AT 60 DIGITS
  const x: number = 7.937253933193771;
  assert_close(
    cyl_bessel_j(1.5, x),
    0.05911326963390223,
    { relative: 2e-15 },
    `J(1.5, ${x})`,
  );
});

void test("keeps the power and gamma in the series while gamma is finite", () => {
  // Γ(171.3) IS FINITE; THE VALUE BY mpmath AT 60 DIGITS
  assert_close(
    cyl_bessel_j(170.3, 2),
    2.9312348731511496e-308,
    { relative: 1e-15 },
    "J(170.3, 2)",
  );
});

void test("sums the series past the pole of an order next to a negative integer", () => {
  // THE TERM WITH THE LEAST DENOMINATOR k(k + v) OUTGROWS THE ONES BEFORE IT;
  // THE VALUE BY mpmath AT 60 DIGITS
  assert_close(
    cyl_bessel_j(-10.000000000000002, 0.78),
    8.053705086278e-6,
    { relative: 1e-12 },
    "J(-10.000000000000002, 0.78)",
  );
});

void test("gives up where a recurrence would take a million steps", () => {
  // WHERE BOOST REPORTS AN EVALUATION ERROR
  assert.ok(Number.isNaN(cyl_bessel_j(1e6, 1e6)));
  assert.ok(Number.isNaN(cyl_bessel_j(3e9, 1.5)));
});

void test("gives up before the continued fraction runs about x terms", () => {
  // THE RECURRENCE WOULD TAKE 5e6 STEPS, AND CF1 ABOUT 4e8 TERMS, WHICH TOOK
  // 1.2 s WHEN IT RAN FIRST
  const start: number = performance.now();
  assert.ok(Number.isNaN(cyl_bessel_j(5e6, 4e8)));
  assert.ok(Number.isNaN(cyl_bessel_j(-5e6 - 0.5, 4e8)));
  assert.ok(performance.now() - start < 500);
});

void test("returns NaN at a NaN argument without iterating", () => {
  // A NaN x PASSES EVERY RANGE TEST, AND THE CONTINUED FRACTION CF1 WOULD RUN
  // ITS 1e8 TERMS: EACH CALL TOOK ABOUT 2 s BEFORE THE GUARD
  const start: number = performance.now();
  for (const v of [2, -2.5, 20.5])
    assert.ok(Number.isNaN(cyl_bessel_j(v, NaN)), `J(${v}, NaN)`);
  assert.ok(performance.now() - start < 1000);
});

void test("takes its limits at zero", () => {
  // J_v(x) ~ (x/2)^v / Γ(v + 1), AND J_(-n) = ±J_n FOR AN INTEGER n
  assert.equal(cyl_bessel_j(0, 0), 1);
  for (const v of [0.5, 1, Infinity, -1, -2])
    assert.equal(cyl_bessel_j(v, 0), 0, `J(${v}, 0)`);
  // Γ(1/2) AND Γ(-3/2) ARE POSITIVE, Γ(-1/2) IS NEGATIVE
  assert.equal(cyl_bessel_j(-0.5, 0), Infinity);
  assert.equal(cyl_bessel_j(-1.5, 0), -Infinity);
  assert.equal(cyl_bessel_j(-2.5, 0), Infinity);
  assert.ok(Number.isNaN(cyl_bessel_j(-Infinity, 0)));
});

void test("propagates NaN outside the positive arguments", () => {
  for (const x of [0, -1])
    assert.ok(Number.isNaN(cyl_bessel_j(NaN, x)), `J(NaN, ${x})`);
});
