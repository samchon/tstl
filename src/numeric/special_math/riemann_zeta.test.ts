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
});

void test("keeps its results at the edges of the domain", () => {
  assert.ok(Number.isNaN(riemann_zeta(Infinity)));
  assert.ok(Number.isNaN(riemann_zeta(-Infinity)));
  // 1 - s ROUNDS TO 1, THE POLE
  for (const s of [-5e-324, -1e-310, -2.2250738585072014e-308, -1e-17])
    assert.equal(riemann_zeta(s), -Infinity, `ζ(${s})`);
  // A SUBNORMAL OR OTHER TINY POSITIVE s TAKES THE SERIES
  for (const s of [5e-324, 1e-310, 2.225073858507201e-308, 1e-20, 4.8e-18])
    assert.equal(riemann_zeta(s), -0.5, `ζ(${s})`);
  // THE FUNCTIONAL EQUATION HAS NO LOWER BOUND
  assert.equal(riemann_zeta(-998), 0);
  assert.equal(riemann_zeta(-999.9), Infinity);
  assert.equal(riemann_zeta(-1000), 0);
  assert.equal(riemann_zeta(-1001), -Infinity);
  assert.equal(riemann_zeta(-1e300), 0);
  assert.equal(riemann_zeta(1e300), 1);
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
