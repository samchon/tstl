import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../../exception/InvalidArgument";
import { assert_close } from "../../internal/test/assert_close";
import { simpson } from "../../internal/test/simpson";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { ellint_2 } from "./ellint_2";

void test("matches the closed forms of the extreme moduli", () => {
  const tolerance = { relative: 1e-14 };
  for (const phi of [-1.2, 0.3, 1.5]) {
    assert_close(ellint_2(0, phi), phi, tolerance, `E(${phi}, 0)`);
    assert_close(ellint_2(1, phi), Math.sin(phi), tolerance, `E(${phi}, 1)`);
  }
});

void test("matches quadrature at any amplitude", () => {
  for (const [k, phi] of [
    [0.5, 1],
    [0.99, 3],
    [-0.7, -5],
  ]) {
    const expected: number = simpson(
      (theta) => Math.sqrt(1 - (k * Math.sin(theta)) ** 2),
      0,
      phi,
      20_000,
    );
    assert_close(
      ellint_2(k, phi),
      expected,
      { relative: 1e-12 },
      `E(${phi}, ${k})`,
    );
  }
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("ellint_2"))
    assert_close(
      ellint_2(args[0], args[1]),
      expected,
      special_math_fixture.TOLERANCE,
      `E(${args})`,
    );
});

void test("rejects a modulus beyond one", () => {
  assert.throws(() => ellint_2(-1.1, 1), InvalidArgument);
});

void test("propagates NaN from the modulus or the amplitude", () => {
  assert.ok(Number.isNaN(ellint_2(NaN, 1)));
  assert.ok(Number.isNaN(ellint_2(0.5, NaN)));
  // ALSO AT A ZERO AMPLITUDE, WHERE EVERY VALID MODULUS GIVES 0
  assert.ok(Number.isNaN(ellint_2(NaN, 0)));
  assert.ok(Number.isNaN(ellint_2(NaN, -0)));
});

void test("diverges with an infinite amplitude", () => {
  assert.equal(ellint_2(0.5, Infinity), Infinity);
  assert.equal(ellint_2(0.5, -Infinity), -Infinity);
});
