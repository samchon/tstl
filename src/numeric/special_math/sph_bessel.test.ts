import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../../exception/InvalidArgument";
import { assert_close } from "../../internal/test/assert_close";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { cyl_bessel_j } from "./cyl_bessel_j";
import { sph_bessel } from "./sph_bessel";

void test("matches the closed forms of the first degrees", () => {
  for (const x of [0.5, 3, 40]) {
    const tolerance = { relative: 1e-13, absolute: 1e-15 };
    assert_close(sph_bessel(0, x), Math.sin(x) / x, tolerance, `j(0, ${x})`);
    assert_close(
      sph_bessel(1, x),
      Math.sin(x) / (x * x) - Math.cos(x) / x,
      tolerance,
      `j(1, ${x})`,
    );
  }
});

void test("follows the power series at tiny arguments", () => {
  // j_n(x) = x^n / (2n + 1)!! (1 - O(x²))
  const tolerance = { relative: 1e-13 };
  for (const x of [1e-20, 1e-300, 1e-310, Number.MIN_VALUE])
    assert_close(sph_bessel(0, x), 1, tolerance, `j(0, ${x})`);
  assert_close(sph_bessel(1, 1e-300), 1e-300 / 3, tolerance, "j(1, 1e-300)");
  assert_close(sph_bessel(2, 1e-100), 1e-200 / 15, tolerance, "j(2, 1e-100)");
  assert.equal(sph_bessel(2, 1e-300), 0);
});

void test("takes the parity of an integer order n + 1/2 below zero", () => {
  // J_(-m) = (-1)^m J_m
  const tolerance = { relative: 1e-13 };
  const x: number = 0.5;
  const scale: number = Math.sqrt(Math.PI / (2 * x));
  assert_close(
    sph_bessel(-1.5, x),
    -scale * cyl_bessel_j(1, x),
    tolerance,
    `j(-1.5, ${x})`,
  );
  assert_close(
    sph_bessel(-2.5, x),
    scale * cyl_bessel_j(2, x),
    tolerance,
    `j(-2.5, ${x})`,
  );
});

void test("propagates NaN alongside an infinite argument", () => {
  assert.ok(Number.isNaN(sph_bessel(NaN, Infinity)));
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("sph_bessel"))
    assert_close(
      sph_bessel(args[0], args[1]),
      expected,
      special_math_fixture.TOLERANCE,
      `j(${args})`,
    );
});

void test("takes its limits at zero and rejects a negative argument", () => {
  assert.equal(sph_bessel(0, 0), 1);
  assert.equal(sph_bessel(1, 0), 0);
  // j_(-1)(x) = cos(x) / x
  assert.equal(sph_bessel(-1, 0), Infinity);
  assert.ok(Number.isNaN(sph_bessel(NaN, 0)));
  assert.throws(() => sph_bessel(0, -1), InvalidArgument);
});

void test("takes the parity in the series where J_(n+1/2) is subnormal", () => {
  // j_(-3/2)(x) = -√(π/2x) J_1(x) = -√(πx/8) (1 - O(x²))
  const x: number = 1e-310;
  assert_close(
    sph_bessel(-1.5, x),
    -Math.sqrt(Math.PI / 8) * Math.sqrt(x),
    { relative: 1e-15 },
    `j(-1.5, ${x})`,
  );
});
