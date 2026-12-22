import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../../exception/InvalidArgument";
import { assert_close } from "../../internal/test/assert_close";
import { simpson } from "../../internal/test/simpson";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { ellint_1 } from "./ellint_1";

void test("matches the closed forms of the extreme moduli", () => {
  const tolerance = { relative: 1e-14 };
  for (const phi of [-1.2, 0.3, 1.5]) {
    assert_close(ellint_1(0, phi), phi, tolerance, `F(${phi}, 0)`);
    assert_close(
      ellint_1(1, phi),
      Math.atanh(Math.sin(phi)),
      tolerance,
      `F(${phi}, 1)`,
    );
  }
  assert.equal(ellint_1(0.5, 0), 0);
});

void test("matches quadrature at any amplitude", () => {
  for (const [k, phi] of [
    [0.5, 1],
    [0.9, 3],
    [-0.7, -5],
    [0.3, 10],
  ]) {
    const expected: number = simpson(
      (theta) => 1 / Math.sqrt(1 - (k * Math.sin(theta)) ** 2),
      0,
      phi,
      20_000,
    );
    assert_close(
      ellint_1(k, phi),
      expected,
      { relative: 1e-12 },
      `F(${phi}, ${k})`,
    );
  }
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("ellint_1"))
    assert_close(
      ellint_1(args[0], args[1]),
      expected,
      special_math_fixture.TOLERANCE,
      `F(${args})`,
    );
});

void test("rejects a modulus beyond one", () => {
  assert.throws(() => ellint_1(1.1, 1), InvalidArgument);
});

void test("propagates NaN from the modulus or the amplitude", () => {
  assert.ok(Number.isNaN(ellint_1(NaN, 1)));
  assert.ok(Number.isNaN(ellint_1(0.5, NaN)));
  // ALSO AT A ZERO AMPLITUDE, WHERE EVERY VALID MODULUS GIVES 0
  assert.ok(Number.isNaN(ellint_1(NaN, 0)));
  assert.ok(Number.isNaN(ellint_1(NaN, -0)));
  assert.ok(Number.isNaN(ellint_1(NaN, Math.PI)));
});

void test("gives +0 at either zero amplitude", () => {
  for (const k of [0, 0.5, -1]) {
    assert.ok(Object.is(ellint_1(k, 0), 0), `ellint_1(${k}, 0)`);
    assert.ok(Object.is(ellint_1(k, -0), 0), `ellint_1(${k}, -0)`);
  }
});

void test("diverges with an infinite amplitude", () => {
  assert.equal(ellint_1(0.5, Infinity), Infinity);
  assert.equal(ellint_1(0.5, -Infinity), -Infinity);
});

void test("diverges with the sign of the amplitude at a unit modulus", () => {
  // THE REMAINDER OF 3π/2 AND 5π/2 IS EXACTLY -π/2 OR π/2, WHERE IT DIVERGES
  for (const k of [1, -1])
    for (const phi of [0.5, 0.75, 1, 1.5, 2.5]) {
      const x: number = phi * Math.PI;
      assert.equal(ellint_1(k, x), Infinity, `F(${phi}π, ${k})`);
      assert.equal(ellint_1(k, -x), -Infinity, `F(-${phi}π, ${k})`);
    }
});
