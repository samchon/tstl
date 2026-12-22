import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../../exception/InvalidArgument";
import { assert_close } from "../../internal/test/assert_close";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { sph_neumann } from "./sph_neumann";

void test("matches the closed forms of the first degrees", () => {
  for (const x of [0.5, 3, 40]) {
    const tolerance = { relative: 1e-13, absolute: 1e-15 };
    assert_close(sph_neumann(0, x), -Math.cos(x) / x, tolerance, `y(0, ${x})`);
    assert_close(
      sph_neumann(1, x),
      -Math.cos(x) / (x * x) - Math.sin(x) / x,
      tolerance,
      `y(1, ${x})`,
    );
  }
});

void test("follows the leading term at tiny arguments", () => {
  // y_n(x) = -(2n - 1)!! / x^(n + 1) (1 + O(x²))
  const tolerance = { relative: 1e-13 };
  assert_close(sph_neumann(0, 1e-300), -1e300, tolerance, "y(0, 1e-300)");
  assert_close(sph_neumann(1, 1e-100), -1e200, tolerance, "y(1, 1e-100)");
  assert_close(sph_neumann(2, 1e-100), -3e300, tolerance, "y(2, 1e-100)");
  assert.equal(sph_neumann(0, 1e-310), -Infinity);
  assert.equal(sph_neumann(2, Number.MIN_VALUE), -Infinity);
});

void test("keeps its precision near the largest double", () => {
  // y_1(x) = -1/x² + O(1), WHERE x² IS SUBNORMAL
  const x: number = 1.1885022274369873e-154;
  assert_close(
    sph_neumann(1, x),
    -(1 / x) / x,
    { relative: 5e-14 },
    `y(1, ${x})`,
  );
});

void test("propagates NaN alongside an infinite argument", () => {
  assert.ok(Number.isNaN(sph_neumann(NaN, Infinity)));
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("sph_neumann"))
    assert_close(
      sph_neumann(args[0], args[1]),
      expected,
      special_math_fixture.TOLERANCE,
      `y(${args})`,
    );
});

void test("takes its limits at zero and rejects a negative argument", () => {
  assert.equal(sph_neumann(0, 0), -Infinity);
  assert.equal(sph_neumann(2, 0), -Infinity);
  // y_(-1)(x) = sin(x) / x, AND y_(-2)(x) = -j_1(x)
  assert.equal(sph_neumann(-1, 0), 1);
  assert.equal(sph_neumann(-2, 0), 0);
  assert.ok(Number.isNaN(sph_neumann(NaN, 0)));
  assert.throws(() => sph_neumann(0, -1), InvalidArgument);
});

void test("keeps a few ulps at tiny arguments", () => {
  // y_0(x) = -cos(x) / x
  for (const x of [1e-300, 1e-200])
    assert_close(sph_neumann(0, x), -1 / x, { relative: 1e-15 }, `y(0, ${x})`);
});
