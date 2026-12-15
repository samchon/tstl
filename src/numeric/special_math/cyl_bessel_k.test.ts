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
