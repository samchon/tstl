import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../../exception/InvalidArgument";
import { assert_close } from "../../internal/test/assert_close";
import { simpson } from "../../internal/test/simpson";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { ellint_1 } from "./ellint_1";
import { ellint_3 } from "./ellint_3";

void test("reduces to the first kind and to circular forms", () => {
  const tolerance = { relative: 1e-14 };
  assert_close(
    ellint_3(0.6, 0, 1.2),
    ellint_1(0.6, 1.2),
    tolerance,
    "Π(0; 1.2, 0.6)",
  );

  // Π(v; phi, 0) = atan(√(1-v) tan phi) / √(1-v) FOR v < 1
  const root: number = Math.sqrt(1 - 0.5);
  assert_close(
    ellint_3(0, 0.5, 1.2),
    Math.atan(root * Math.tan(1.2)) / root,
    tolerance,
    "Π(0.5; 1.2, 0)",
  );
});

void test("matches quadrature at any amplitude", () => {
  for (const [k, v, phi] of [
    [0.5, 0.3, 1],
    [0.9, -2, 3],
    [0.5, -1e4, 1],
    [-0.7, 0.8, -5],
  ]) {
    const expected: number = simpson(
      (theta) => {
        const sin: number = Math.sin(theta);
        return 1 / ((1 - v * sin * sin) * Math.sqrt(1 - (k * sin) ** 2));
      },
      0,
      phi,
      20_000,
    );
    assert_close(
      ellint_3(k, v, phi),
      expected,
      { relative: 1e-12 },
      `Π(${v}; ${phi}, ${k})`,
    );
  }
});

void test("takes the principal value across the pole", () => {
  // THE COMPLETE PRINCIPAL VALUE VANISHES AT k = 0, LEAVING THE REDUCED
  // AMPLITUDE: ∫ dθ / (1 - v sin²θ) = atanh(√(v-1) tan phi) / √(v-1)
  const root: number = Math.sqrt(1.1 - 1);
  assert_close(
    ellint_3(0, 1.1, 2),
    Math.atanh(root * Math.tan(2 - Math.PI)) / root,
    { relative: 1e-13 },
    "Π(1.1; 2, 0)",
  );
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("ellint_3"))
    assert_close(
      ellint_3(args[0], args[1], args[2]),
      expected,
      special_math_fixture.TOLERANCE,
      `Π(${args})`,
    );
});

void test("rejects a modulus beyond one and a characteristic past the pole", () => {
  assert.throws(() => ellint_3(1.1, 0, 1), InvalidArgument);
  assert.throws(() => ellint_3(0.5, 2, 1.2), InvalidArgument);
});

void test("stays accurate as the characteristic tends to minus infinity", () => {
  // ONLY THE NEIGHBORHOOD OF 0 COUNTS: THE INTEGRAL TENDS TO pi / (2 sqrt(-v))
  for (const v of [-1e100, -1e160, -1e300])
    assert_close(
      ellint_3(0.5, v, 1),
      Math.PI / (2 * Math.sqrt(-v)),
      { relative: 1e-12 },
      `v = ${v}`,
    );
});

void test("vanishes at an infinite characteristic only below zero", () => {
  // THE INTEGRAND IS NaN AT sin = 0, WHERE A POSITIVE AMPLITUDE STARTS
  for (const phi of [1, Math.PI, 3e-319, 1e-320])
    assert.ok(Number.isNaN(ellint_3(0.5, -Infinity, phi)), `phi = ${phi}`);
  assert.ok(Number.isNaN(ellint_3(1, -Infinity, 1)));
  for (const phi of [-1, -3, -1e-150])
    assert.ok(Object.is(ellint_3(0.5, -Infinity, phi), -0), `phi = ${phi}`);
  // sin² UNDERFLOWS NEAR THE END OF A TINY NEGATIVE AMPLITUDE
  for (const phi of [-1e-160, -1e-300])
    assert.ok(Number.isNaN(ellint_3(0.5, -Infinity, phi)), `phi = ${phi}`);
  // k² sin² = 1 MAKES THE INTEGRAND NaN
  assert.ok(Number.isNaN(ellint_3(1, -Infinity, -Math.PI / 2)));
  for (const k of [1, -1])
    assert.ok(Object.is(ellint_3(k, -Infinity, -3), -0), `k = ${k}`);
});

void test("gives NaN at a positive infinite characteristic", () => {
  // THE VALIDATION ACCEPTS v = Infinity ONLY WHERE 1 / sin²(phi) OVERFLOWS
  for (const phi of [1e-155, -1e-160, -7e-155])
    for (const k of [0, 0.5, 1])
      assert.ok(
        Number.isNaN(ellint_3(k, Infinity, phi)),
        `k = ${k}, phi = ${phi}`,
      );
  assert.throws(() => ellint_3(0.5, Infinity, 1e-150), InvalidArgument);
});

void test("tends to the first kind as the characteristic tends to zero", () => {
  // k² sin² / v OVERFLOWS FOR A SUBNORMAL v
  for (const v of [-1e-310, -5e-324])
    assert_close(
      ellint_3(0.5, v, 1),
      ellint_1(0.5, 1),
      { relative: 1e-14 },
      `v = ${v}`,
    );
});

void test("vanishes at a zero amplitude even with an infinite characteristic", () => {
  // AN INFINITE v TIMES sin(0) WOULD BE NaN INSIDE THE INTEGRAND
  for (const v of [-Infinity, Infinity]) assert.equal(ellint_3(0.5, v, 0), 0);
});

void test("diverges only with a positive infinite amplitude", () => {
  assert.equal(ellint_3(0.5, 0.2, Infinity), Infinity);
  assert.equal(ellint_3(0.5, 2, Infinity), Infinity);
  assert.ok(Number.isNaN(ellint_3(0.5, 0.2, -Infinity)));
  assert.ok(Number.isNaN(ellint_3(0.5, -3, -Infinity)));
  assert.ok(Number.isNaN(ellint_3(0.5, Infinity, Infinity)));
});

void test("diverges at a unit modulus and a right-angle amplitude", () => {
  for (const v of [-1e300, -0.5, 0, 0.5, 1]) {
    assert.equal(ellint_3(1, v, Math.PI / 2), Infinity, `v = ${v}`);
    assert.equal(ellint_3(-1, v, -Math.PI / 2), -Infinity, `v = ${v}`);
  }
});

void test("propagates NaN from the modulus or the characteristic", () => {
  assert.ok(Number.isNaN(ellint_3(0.5, NaN, 1)));
  assert.ok(Number.isNaN(ellint_3(NaN, -2, 1)));
  assert.equal(ellint_3(0.5, 0.5, NaN), 0);
});
