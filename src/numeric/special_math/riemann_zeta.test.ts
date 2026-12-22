import assert from "node:assert/strict";
import { test } from "vitest";

import { assert_close } from "../../internal/test/assert_close";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { lgamma } from "./lgamma";
import { riemann_zeta } from "./riemann_zeta";

void test("matches the known values", () => {
  const tolerance = { relative: 1e-14 };
  assert_close(riemann_zeta(2), Math.PI ** 2 / 6, tolerance, "ζ(2)");
  assert_close(riemann_zeta(4), Math.PI ** 4 / 90, tolerance, "ζ(4)");
  assert_close(riemann_zeta(3), 1.2020569031595942, tolerance, "ζ(3)");
  assert_close(riemann_zeta(0.5), -1.4603545088095868, tolerance, "ζ(1/2)");
  assert_close(riemann_zeta(0), -0.5, tolerance, "ζ(0)");
  assert_close(riemann_zeta(-1), -1 / 12, tolerance, "ζ(-1)");
  assert_close(riemann_zeta(-3), 1 / 120, tolerance, "ζ(-3)");
});

void test("follows the pole at one", () => {
  // ζ(1 + ε) = 1/ε + γ + γ1 ε + O(ε²), γ1 THE FIRST STIELTJES CONSTANT
  const epsilon: number = 1e-4;
  assert_close(
    riemann_zeta(1 + epsilon),
    1 / epsilon + 0.5772156649015329 + 0.0728158454836767 * epsilon,
    { relative: 1e-12 },
    "ζ(1 + 1e-4)",
  );
  assert.equal(riemann_zeta(1), Infinity);
  assert.equal(riemann_zeta(Infinity), 1);
});

void test("stays continuous on both sides of zero", () => {
  // ζ(s) = -1/2 - ln(2π) s / 2 + O(s²)
  for (const s of [
    -1e-10,
    -1e-16,
    -1e-300,
    -Number.MIN_VALUE,
    Number.MIN_VALUE,
    1e-10,
  ])
    assert_close(
      riemann_zeta(s),
      -0.5 - 0.9189385332046727 * s,
      { relative: 1e-14 },
      `ζ(${s})`,
    );
});

void test("propagates NaN", () => {
  assert.ok(Number.isNaN(riemann_zeta(NaN)));
  assert.ok(Number.isNaN(riemann_zeta(-Infinity)));
});

void test("vanishes exactly at the trivial zeros", () => {
  assert.equal(riemann_zeta(-2), 0);
  assert.equal(riemann_zeta(-40), 0);
  assert.equal(riemann_zeta(-400), 0);
});

void test("matches the exact values at the negative odd integers", () => {
  // ζ(1 - 2n) = (-1)^n T_n / (4^n (4^n - 1)), WITH T_n THE TANGENT NUMBERS.
  // FROM n = 131 ON, IT OVERFLOWS
  let power: bigint = BigInt(1);
  tangent_numbers(160).forEach((tangent, i) => {
    const n: number = i + 1;
    power *= BigInt(4);
    const magnitude: number = ratio(tangent, power * (power - BigInt(1)));
    assert_close(
      riemann_zeta(1 - 2 * n),
      n % 2 === 0 ? magnitude : -magnitude,
      { relative: 1e-14 },
      `ζ(${1 - 2 * n})`,
    );
  });
  assert.equal(riemann_zeta(-1e15 - 1), -Infinity);
});

void test("stays continuous where Γ(1 - s) overflows", () => {
  // THE FUNCTIONAL EQUATION BY LOGARITHMS, WHERE ζ(1 - s) ROUNDS TO 1
  for (const s of [-168.5, -169.25, -170.5, -200.75, -250.125])
    assert_close(
      riemann_zeta(s),
      2 *
        Math.sin((Math.PI * (s % 4)) / 2) *
        Math.exp(lgamma(1 - s) - (1 - s) * Math.log(2 * Math.PI)),
      { relative: 1e-12 },
      `ζ(${s})`,
    );
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("riemann_zeta"))
    assert_close(
      riemann_zeta(args[0]),
      expected,
      special_math_fixture.TOLERANCE,
      `ζ(${args})`,
    );
});

/**
 * Compute the first `count` tangent numbers `1, 2, 16, 272, ...`.
 *
 * @see R. P. Brent and D. Harvey, "Fast computation of Bernoulli, tangent and
 * secant numbers" (2013), algorithm 1.
 */
function tangent_numbers(count: number): bigint[] {
  const output: bigint[] = [BigInt(1)];
  for (let k: number = 1; k < count; ++k)
    output.push(BigInt(k) * output[k - 1]);
  for (let k: number = 1; k < count; ++k)
    for (let j: number = k; j < count; ++j)
      output[j] = BigInt(j - k) * output[j - 1] + BigInt(j - k + 2) * output[j];
  return output;
}

/** Divide two positive integers, with at least 60 bits before the rounding. */
function ratio(x: bigint, y: bigint): number {
  const scale: number = 2 ** 80;
  const quotient: number = Number(x / y);
  return quotient > scale ? quotient : Number((x * BigInt(scale)) / y) / scale;
}
