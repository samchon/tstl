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
  assert.ok(Number.isNaN(cyl_bessel_k(1, Infinity)));
  assert.ok(Number.isNaN(cyl_bessel_k(NaN, 1)));
  assert.ok(Number.isNaN(cyl_bessel_k(1, NaN)));
  assert.ok(Number.isNaN(cyl_bessel_k(Infinity, NaN)));
  assert.ok(Number.isNaN(cyl_bessel_k(NaN, Infinity)));
  assert.throws(() => cyl_bessel_k(1, 0), InvalidArgument);
});

void test("gives up on an infinite order or one out of reach", () => {
  assert.ok(Number.isNaN(cyl_bessel_k(Infinity, 2.5)));
  assert.ok(Number.isNaN(cyl_bessel_k(-Infinity, 2.5)));
  // THE RECURRENCES WOULD TAKE 1e300 STEPS
  assert.ok(Number.isNaN(cyl_bessel_k(1e300, 2.5)));
});

void test("equals K_0 at a subnormal order", () => {
  for (const [n, x] of [
    [5e-324, 0.5],
    [-5e-324, 1],
    [5e-324, 1e-310],
    [5e-324, 100],
  ])
    assert_close(
      cyl_bessel_k(n, x),
      cyl_bessel_k(0, x),
      { relative: 1e-13 },
      `K(${n}, ${x})`,
    );
});

void test("overflows at an integer order where one power overflows alone", () => {
  // (x/2)^-n OVERFLOWS, (x/2)^(2 - n) DOES NOT
  for (const n of [2, -2])
    assert.equal(cyl_bessel_k(n, 2.2250738585072014e-308), Infinity);
  assert.equal(cyl_bessel_k(3, 2.2250738585072014e-308), Infinity);
  assert.equal(cyl_bessel_k(-3, 3e-308), Infinity);
  assert.equal(cyl_bessel_k(2, 5e-324), Infinity);
  // BOTH (x/2)^-5 AND (x/2)^-3 OVERFLOW
  assert.equal(cyl_bessel_k(5, 5e-308), 0);
  assert.ok(Number.isNaN(cyl_bessel_k(1, 5e-324)));
});

void test("takes a failed evaluation near zero from the first kind", () => {
  assert.equal(cyl_bessel_k(2.5, 1e-310), Infinity);
  assert.ok(Number.isNaN(cyl_bessel_k(3.3, 5e-324)));
  assert_close(
    cyl_bessel_k(0.9, 1e-310),
    9.970658347804577e278,
    { relative: 1e-14 },
    "K(0.9, 1e-310)",
  );
});

void test("takes I_(1/2) as sqrt(2 / (πx)) sinh(x) where the order 1/2 fails", () => {
  for (const n of [0.5, -0.5]) {
    assert_close(
      cyl_bessel_k(n, 8e-309),
      1.4012478040994828e154,
      { relative: 1e-14 },
      `K(${n}, 8e-309)`,
    );
    // sqrt(2 / (πx)) OVERFLOWS BELOW ABOUT x = 3.5e-309
    assert.equal(cyl_bessel_k(n, 1e-310), -Infinity);
    assert.ok(Number.isNaN(cyl_bessel_k(n, 5e-324)));
  }
});
