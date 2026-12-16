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
  assert.ok(Number.isNaN(cyl_bessel_j(2, Infinity)));
  assert.ok(Number.isNaN(cyl_bessel_j(1, 1e15)));
  assert.ok(Number.isNaN(cyl_bessel_j(2, -1e300)));
  assert.ok(Number.isNaN(cyl_bessel_j(NaN, 1)));
  assert.ok(Number.isNaN(cyl_bessel_j(NaN, Infinity)));
  assert.ok(Number.isNaN(cyl_bessel_j(Infinity, NaN)));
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

void test("gives up on an infinite order or one out of reach", () => {
  assert.ok(Number.isNaN(cyl_bessel_j(Infinity, 2.5)));
  // THE RECURRENCES WOULD TAKE 1e300 STEPS
  assert.ok(Number.isNaN(cyl_bessel_j(1e300, 2.5)));
  assert.ok(Number.isNaN(cyl_bessel_j(-Infinity, 2.5)));
});

void test("overflows past 1e15 at the orders between -142.2 and -100", () => {
  // THE TERMS OF THE FORMER POWER SERIES SHARE THE SIGN (-1)^floor(-n)
  assert.equal(cyl_bessel_j(-120.3, Infinity), Infinity);
  assert.equal(cyl_bessel_j(-141.5, 1e15), -Infinity);
  assert.equal(cyl_bessel_j(-100.5, 1e300), Infinity);
  assert.equal(cyl_bessel_j(-142.2, 1e15), Infinity);
  assert.ok(Number.isNaN(cyl_bessel_j(-142.3, 1e15)));
  assert.ok(Number.isNaN(cyl_bessel_j(-99.5, 1e15)));
  assert.ok(Number.isNaN(cyl_bessel_j(-120, 1e15)));
});

void test("keeps the sign of a zero at a negative argument", () => {
  assert.ok(Object.is(cyl_bessel_j(3, -1e-200), 0));
  assert.ok(Object.is(cyl_bessel_j(-49, -1e-200), -0));
  // FROM |n| = 637.6332191019412, OR WHERE (|x|/2)^(|n| + 200) OVERFLOWS, THE
  // ZERO TAKES THE PARITY
  assert.ok(Object.is(cyl_bessel_j(-999, -1e-300), 0));
  assert.ok(Object.is(cyl_bessel_j(-701, -1e-300), 0));
  assert.ok(Object.is(cyl_bessel_j(255, -10), -0));
  assert.ok(Object.is(cyl_bessel_j(-255, -10), 0));
});

void test("takes a failed evaluation near zero from the first terms", () => {
  assert.equal(cyl_bessel_j(-0.5, 1e-310), 7.97884560802847e154);
  assert.equal(cyl_bessel_j(-0.5, 5e-324), Infinity);
  assert.equal(cyl_bessel_j(-2.5, 1e-310), Infinity);
  assert.equal(cyl_bessel_j(-3.3, 1e-300), -Infinity);
  // UP TO n > -738.6332191019412
  assert.equal(cyl_bessel_j(-637.1, 1e-310), -Infinity);
  assert.equal(cyl_bessel_j(-700.3, 1e-300), Infinity);
  assert.ok(Number.isNaN(cyl_bessel_j(-738.7, 1e-310)));
  assert_close(
    cyl_bessel_j(-0.9, 1e-310),
    1.961491010654979e278,
    { relative: 1e-14 },
    "J(-0.9, 1e-310)",
  );
});
