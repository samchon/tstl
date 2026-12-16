import assert from "node:assert/strict";
import { test } from "vitest";

import { assert_close } from "../../internal/test/assert_close";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { beta } from "./beta";

void test("matches the closed forms", () => {
  const tolerance = { relative: 1e-14 };
  assert_close(beta(0.5, 0.5), Math.PI, tolerance, "B(0.5, 0.5)");
  assert_close(beta(2, 3), 1 / 12, tolerance, "B(2, 3)");
  assert_close(beta(1, 7.5), 1 / 7.5, tolerance, "B(1, 7.5)");
});

void test("stays finite where the gamma values overflow", () => {
  // ln B(200, 200) = 2 ln(199!) - ln(399!)
  let expected: number = 0;
  for (let i: number = 2; i < 200; ++i) expected += 2 * Math.log(i);
  for (let i: number = 2; i < 400; ++i) expected -= Math.log(i);
  assert_close(
    beta(200, 200),
    Math.exp(expected),
    { relative: 1e-12 },
    "B(200, 200)",
  );
  assert_close(beta(1, 300), 1 / 300, { relative: 1e-12 }, "B(1, 300)");
  // Γ(1e-300)² OVERFLOWS; B(x, y) = (x + y) / (x y) AS x AND y VANISH
  assert_close(beta(1e-300, 1e-300), 2e300, { relative: 1e-12 }, "B(1e-300)");
});

void test("returns NaN at an infinite argument", () => {
  assert.ok(Number.isNaN(beta(Infinity, 1)));
});

void test("returns NaN at a pole of Γ, however far out", () => {
  // x, y OR x + y IS A NEGATIVE INTEGER
  for (const [x, y] of [
    [0.5, -1],
    [0.5, -142],
    [-151, 10.5],
    [-1000, 2],
    [-5.5, -5.5],
    [-140.5, -1.5],
    [0.5, -142.5],
    [-0.5, -142.5],
  ])
    assert.ok(Number.isNaN(beta(x, y)), `B(${x}, ${y})`);
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("beta"))
    assert_close(
      beta(args[0], args[1]),
      expected,
      special_math_fixture.TOLERANCE,
      `B(${args})`,
    );
});
