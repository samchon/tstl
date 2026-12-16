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

void test("takes one at zero and rejects what has no real value", () => {
  assert.equal(cyl_bessel_i(0, 0), 1);
  assert.ok(Number.isNaN(cyl_bessel_i(2, Infinity)));
  assert.ok(Number.isNaN(cyl_bessel_i(1, 1e300)));
  assert.equal(cyl_bessel_i(0.5, 1e300), Infinity);
  assert.ok(Number.isNaN(cyl_bessel_i(1, NaN)));
  assert.ok(Number.isNaN(cyl_bessel_i(NaN, 1)));
  assert.ok(Number.isNaN(cyl_bessel_i(NaN, Infinity)));
  assert.ok(Number.isNaN(cyl_bessel_i(Infinity, NaN)));
  assert.throws(() => cyl_bessel_i(1, 0), InvalidArgument);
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

void test("gives up on an infinite order or one out of reach", () => {
  assert.ok(Number.isNaN(cyl_bessel_i(Infinity, 2.5)));
  // THE RECURRENCES WOULD TAKE 1e300 STEPS
  assert.ok(Number.isNaN(cyl_bessel_i(1e300, 2.5)));
  assert.ok(Number.isNaN(cyl_bessel_i(-Infinity, 2.5)));
});

void test("keeps a zero positive at a negative argument", () => {
  assert.ok(Object.is(cyl_bessel_i(3, -1e-200), 0));
  // FROM n = 637.6332191019412, OR WHERE (|x|/2)^(n + 200) OVERFLOWS, THE
  // ZERO TAKES THE PARITY
  assert.ok(Object.is(cyl_bessel_i(701, -1e-300), -0));
  assert.ok(Object.is(cyl_bessel_i(251, -10), -0));
});

void test("takes a failed evaluation near zero from the first terms", () => {
  assert.equal(cyl_bessel_i(-1.5, 1e-310), -Infinity);
  assert.equal(cyl_bessel_i(-12.4, 1e-300), Infinity);
  // THE SECOND TERM OVERFLOWS TOO, WITH THE OPPOSITE SIGN
  assert.ok(Number.isNaN(cyl_bessel_i(-3.3, 5e-324)));
  assert_close(
    cyl_bessel_i(-0.9, 1e-310),
    1.961491010654979e278,
    { relative: 1e-14 },
    "I(-0.9, 1e-310)",
  );
});

void test("overflows at the order 1/2 where x / 2 rounds to zero", () => {
  // sqrt(2 / (πx)) OVERFLOWS, THOUGH I_(1/2)(5e-324) IS 1.78e-162
  assert.equal(cyl_bessel_i(0.5, 5e-324), Infinity);
  assert_close(
    cyl_bessel_i(0.5, 1e-323),
    2.508114666398233e-162,
    { relative: 1e-14 },
    "I(0.5, 1e-323)",
  );
});
