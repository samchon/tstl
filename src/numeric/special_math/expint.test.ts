import assert from "node:assert/strict";
import { test } from "vitest";

import { assert_close } from "../../internal/test/assert_close";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { expint } from "./expint";

void test("matches the known values on both sides of zero", () => {
  const tolerance = { relative: 1e-14 };
  assert_close(expint(1), 1.8951178163559368, tolerance, "Ei(1)");
  assert_close(expint(-1), -0.21938393439552029, tolerance, "Ei(-1)");
  assert_close(expint(-2), -0.04890051070806112, tolerance, "Ei(-2)");
});

void test("has the derivative e^x / x across every branch", () => {
  for (const x of [-30, -3, -0.5, 0.5, 5, 30, 49.9, 50.1, 300]) {
    const h: number = 1e-6 * Math.abs(x);
    const slope: number = (expint(x + h) - expint(x - h)) / (2 * h);
    assert_close(slope, Math.exp(x) / x, { relative: 1e-7 }, `Ei'(${x})`);
  }
});

void test("diverges at zero and settles at the infinities", () => {
  assert.equal(expint(0), -Infinity);
  assert.equal(expint(Infinity), Infinity);
  assert.ok(Number.isFinite(expint(710)));
  assert.equal(expint(720), Infinity);
});

void test("keeps its results at the edges of the domain", () => {
  assert.ok(Number.isNaN(expint(-Infinity)));
  for (const x of [-1e300, -2.0092813275152206e282])
    assert.ok(Object.is(expint(x), -0), `Ei(${x})`);
  // Ei(x) = γ + ln|x| + O(x) NEAR THE POLE
  for (const x of [-5e-324, -3e-309])
    assert_close(
      expint(x),
      0.5772156649015329 + Math.log(-x),
      { relative: 1e-15 },
      `Ei(${x})`,
    );
});

void test("propagates NaN", () => {
  assert.ok(Number.isNaN(expint(NaN)));
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("expint"))
    assert_close(
      expint(args[0]),
      expected,
      special_math_fixture.TOLERANCE,
      `Ei(${args})`,
    );
});
