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
  assert_close(expint(-0.5), -0.5597735947761608, tolerance, "Ei(-0.5)");
  assert_close(expint(-10), -4.156968929685325e-6, tolerance, "Ei(-10)");
  assert_close(expint(2), 4.95423435600189, tolerance, "Ei(2)");
  assert_close(expint(10), 2492.2289762418777, tolerance, "Ei(10)");
  assert_close(expint(20), 25615652.664056588, tolerance, "Ei(20)");
  assert_close(expint(50), 1.058563689713169e20, tolerance, "Ei(50)");
});

void test("has the derivative e^x / x across every branch", () => {
  for (const x of [
    -30, -3, -1, -0.5, 0.5, 5, 6, 8, 10, 15, 20, 30, 40, 50, 300,
  ]) {
    const h: number = 1e-6 * Math.abs(x);
    const slope: number = (expint(x + h) - expint(x - h)) / (2 * h);
    assert_close(slope, Math.exp(x) / x, { relative: 1e-7 }, `Ei'(${x})`);
  }
});

void test("keeps its relative precision next to the root", () => {
  // THE ROOT r = 0.37250741078136663446... LIES 1.3140183414386e-17 ABOVE THE
  // NEAREST DOUBLE. WITH f = e^r / r,
  // Ei(r + h) = h f + h² f' / 2 + h³ f'' / 6
  const root: number = 0.3725074107813666;
  const slope: number = Math.exp(root) / root;
  const second: number = slope * (1 - 1 / root);
  const third: number = slope * (1 - 2 / root + 2 / (root * root));
  for (const x of [root, 0.3725, 0.37251]) {
    const h: number = x - root - 1.3140183414386e-17;
    assert_close(
      expint(x),
      h * (slope + h * (second / 2 + (h * third) / 6)),
      { relative: 1e-13 },
      `Ei(${x})`,
    );
  }
});

void test("diverges at zero and settles at the infinities", () => {
  assert.equal(expint(0), -Infinity);
  assert.equal(expint(Infinity), Infinity);
  assert.equal(expint(-Infinity), 0);
  assert.ok(Number.isFinite(expint(710)));
  assert.equal(expint(720), Infinity);
  // E1(720) ~ e^-720 / 720 IS SUBNORMAL
  assert.ok(expint(-720) < 0);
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
