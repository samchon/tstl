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
  assert.equal(ellint_3(0.5, -Infinity, 1), 0);
  assert.equal(ellint_3(0.5, -Infinity, Math.PI), 0);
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

void test("gives +0 at either zero amplitude", () => {
  for (const v of [0.2, -Infinity, Infinity])
    for (const phi of [0, -0]) {
      const value: number = ellint_3(0.5, v, phi);
      assert.ok(Object.is(value, 0), `ellint_3(0.5, ${v}, ${phi}) = ${value}`);
    }
  assert.ok(Number.isNaN(ellint_3(NaN, 0.2, -0)));
  assert.ok(Number.isNaN(ellint_3(0.5, NaN, -0)));
});

void test("diverges with an infinite amplitude", () => {
  assert.equal(ellint_3(0.5, 0.2, Infinity), Infinity);
  assert.equal(ellint_3(0.5, 0.2, -Infinity), -Infinity);
  assert.equal(ellint_3(0.5, -3, -Infinity), -Infinity);
  // EACH HALF TURN ADDS THE NEGATIVE COMPLETE PRINCIPAL VALUE
  assert.equal(ellint_3(0.5, 2, Infinity), -Infinity);
});

void test("diverges at a unit modulus or characteristic from π/2 on", () => {
  for (const [k, v] of [
    [1, -3],
    [1, -0.5],
    [-1, 0],
    [1, 0.5],
    [0.5, 1],
    [1, 1],
  ])
    for (const phi of [0.5, 1.5, 2.5]) {
      const x: number = phi * Math.PI;
      assert.equal(ellint_3(k, v, x), Infinity, `Π(${v}; ${phi}π, ${k})`);
      assert.equal(ellint_3(k, v, -x), -Infinity, `Π(${v}; -${phi}π, ${k})`);
    }
  // NEXT TO π/2 THE INTEGRAND IS 1 / ((1 - v) cos θ), NEGATIVE FOR v > 1
  assert.equal(ellint_3(1, 1.1, 2), -Infinity);
});

void test("diverges at the amplitude of the pole", () => {
  for (const phi of [0.3, 0.7, 1.2]) {
    const v: number = 1 / Math.pow(Math.sin(phi), 2);
    assert.equal(ellint_3(0.5, v, phi), Infinity, `phi = ${phi}`);
    assert.equal(ellint_3(0.5, v, -phi), -Infinity, `phi = ${-phi}`);
    assert.ok(Number.isNaN(ellint_3(NaN, v, phi)), `phi = ${phi}, k = NaN`);
  }
});

void test("propagates NaN from the modulus or the characteristic", () => {
  assert.ok(Number.isNaN(ellint_3(1, NaN, Math.PI / 2)));
  assert.ok(Number.isNaN(ellint_3(0.5, NaN, 1)));
  assert.ok(Number.isNaN(ellint_3(NaN, -2, 1)));
  // ALSO AT A ZERO AMPLITUDE, WHERE EVERY VALID ARGUMENT GIVES 0
  assert.ok(Number.isNaN(ellint_3(NaN, 0.2, 0)));
  assert.ok(Number.isNaN(ellint_3(0.5, NaN, 0)));
  assert.ok(Number.isNaN(ellint_3(NaN, Infinity, 0)));
});
