import assert from "node:assert/strict";
import { test } from "vitest";

import { assert_close } from "../../internal/test/assert_close";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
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
});

void test("vanishes exactly at the trivial zeros", () => {
  assert.equal(riemann_zeta(-2), 0);
  assert.equal(riemann_zeta(-40), 0);
  assert.equal(riemann_zeta(-400), 0);
});

void test("stays accurate where Γ(1 - s) overflows", () => {
  // ζ(1 - 2n) = (-1)^n 2 (2n)! ζ(2n) / ((2π)^(2n) 2n), WITH n = 86, ζ(172) = 1
  let log: number = Math.log(2) - 172 * Math.log(2 * Math.PI) - Math.log(172);
  for (let i: number = 2; i <= 172; ++i) log += Math.log(i);
  assert_close(
    riemann_zeta(-171),
    Math.exp(log),
    { relative: 1e-12 },
    "ζ(-171)",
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
