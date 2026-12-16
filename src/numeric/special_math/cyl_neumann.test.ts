import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../../exception/InvalidArgument";
import { assert_close } from "../../internal/test/assert_close";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { cyl_neumann } from "./cyl_neumann";

void test("matches the closed forms of the half-integer orders", () => {
  for (const x of [0.1, 1, 1.9, 2, 5, 30, 200, 5000]) {
    const envelope: number = Math.sqrt(2 / (Math.PI * x));
    // STEED'S METHOD LOSES O(x) ULPS, SO THE ENVELOPE SETS THE SCALE
    const tolerance = { relative: 1e-12, absolute: 1e-12 * envelope };
    assert_close(
      cyl_neumann(0.5, x),
      -envelope * Math.cos(x),
      tolerance,
      `Y(0.5, ${x})`,
    );
    assert_close(
      cyl_neumann(-0.5, x),
      envelope * Math.sin(x),
      tolerance,
      `Y(-0.5, ${x})`,
    );
    assert_close(
      cyl_neumann(1.5, x),
      -envelope * (Math.cos(x) / x + Math.sin(x)),
      tolerance,
      `Y(1.5, ${x})`,
    );
  }
});

void test("keeps its precision at tiny arguments", () => {
  for (const x of [1e-20, 1e-100, 1e-300]) {
    const envelope: number = Math.sqrt(2 / (Math.PI * x));
    const tolerance = { relative: 1e-13 };
    assert_close(
      cyl_neumann(0.5, x),
      -envelope * Math.cos(x),
      tolerance,
      `Y(0.5, ${x})`,
    );
    assert_close(
      cyl_neumann(-0.5, x),
      envelope * Math.sin(x),
      tolerance,
      `Y(-0.5, ${x})`,
    );
    // Y_1(x) = -2 / (πx) + O(x log x)
    assert_close(
      cyl_neumann(1, x),
      -2 / (Math.PI * x),
      tolerance,
      `Y(1, ${x})`,
    );
  }
});

void test("keeps its precision at a fractional order near the least normal", () => {
  // Y_v(x) = -Γ(v) (2/x)^v / π (1 + O(x^2v)) FOR 0 < v < 1, AND
  // Y_-v(x) = cos(vπ) Y_v(x) + sin(vπ) J_v(x), WHERE J_v(x) VANISHES
  const cases: [number, number, number][] = [
    [0.9, 2.2250738585072014e-308, 1.0686287021193193],
    [0.1, 1e-290, 9.513507698668732],
  ];
  const tolerance = { relative: 5e-15 };
  for (const [v, x, gamma] of cases) {
    const expected: number = -(gamma * Math.pow(2 / x, v)) / Math.PI;
    assert_close(cyl_neumann(v, x), expected, tolerance, `Y(${v}, ${x})`);
    assert_close(
      cyl_neumann(-v, x),
      Math.cos(v * Math.PI) * expected,
      tolerance,
      `Y(${-v}, ${x})`,
    );
  }
  // A SUBNORMAL x WHOSE HALF ROUNDS: Y_0.5(x) = -√(2/πx) cos(x)
  const odd: number = 2.1134890398365915e-308;
  assert_close(
    cyl_neumann(0.5, odd),
    -Math.sqrt(2 / Math.PI) / Math.sqrt(odd),
    { relative: 1e-14 },
    `Y(0.5, ${odd})`,
  );
});

void test("overflows to -Infinity instead of NaN", () => {
  assert.equal(cyl_neumann(200, 1), -Infinity);
  // Y_(-200.5) = J_200.5, WHICH UNDERFLOWS; ITS cos(200.5π) Y_200.5 TERM IS 0 · ∞
  assert.equal(cyl_neumann(-200.5, 1), 0);
});

void test("matches published values at integer orders", () => {
  const tolerance = { relative: 1e-13 };
  assert_close(cyl_neumann(0, 1), 0.08825696421567696, tolerance, "Y(0, 1)");
  assert_close(cyl_neumann(1, 1), -0.7812128213002887, tolerance, "Y(1, 1)");
  assert_close(cyl_neumann(-3, 1), -cyl_neumann(3, 1), tolerance, "Y(-3, 1)");
  assert_close(cyl_neumann(-2, 1), cyl_neumann(2, 1), tolerance, "Y(-2, 1)");
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("cyl_neumann"))
    assert_close(
      cyl_neumann(args[0], args[1]),
      expected,
      special_math_fixture.TOLERANCE,
      `Y(${args})`,
    );
});

void test("requires a positive argument", () => {
  assert.equal(cyl_neumann(1, Infinity), 0);
  assert.ok(Number.isNaN(cyl_neumann(1, NaN)));
  assert.ok(Number.isNaN(cyl_neumann(NaN, 1)));
  assert.throws(() => cyl_neumann(1, 0), InvalidArgument);
});

void test("diverges at an infinite order and gives up on an order out of reach", () => {
  assert.equal(cyl_neumann(Infinity, 2.5), -Infinity);
  // THE RECURRENCES WOULD TAKE 1e300 STEPS; AT -Infinity Y HAS NO LIMIT
  assert.ok(Number.isNaN(cyl_neumann(1e300, 2.5)));
  assert.ok(Number.isNaN(cyl_neumann(-Infinity, 2.5)));
});

void test("follows the leading term where it leaves the double range", () => {
  // Y_n(x) ~ -(n - 1)! (2/x)^n / π, AND Y_(-n) = (-1)^n Y_n
  assert.equal(cyl_neumann(1, Number.MIN_VALUE), -Infinity);
  assert.equal(cyl_neumann(20, 1e-300), -Infinity);
  assert.equal(cyl_neumann(-3, 1e-310), Infinity);
  // Y_(-v) = cos(vπ) Y_v + sin(vπ) J_v, WITH cos(20.25π) > 0
  assert.equal(cyl_neumann(-20.25, 1e-300), -Infinity);

  const tolerance = { relative: 1e-13 };
  // Y_1(x) = -2 / (πx) + O(x ln x), NEAR THE TOP OF THE DOUBLE RANGE
  assert_close(
    cyl_neumann(1, 1e-308),
    -2 / (Math.PI * 1e-308),
    tolerance,
    "Y(1, 1e-308)",
  );
  // Y_0(x) = (2/π) (ln(x/2) + γ) + O(x² ln x)
  assert_close(
    cyl_neumann(0, Number.MIN_VALUE),
    (2 / Math.PI) *
      (Math.log(Number.MIN_VALUE) - Math.LN2 + 0.5772156649015329),
    tolerance,
    "Y(0, MIN_VALUE)",
  );
  // -sqrt(2 / (πx)) cos(x) ~ -sqrt(2 / (πx)), AND
  // sqrt(2 / (πx)) sin(x) ~ sqrt(2x / π)
  assert_close(
    cyl_neumann(0.5, Number.MIN_VALUE),
    -Math.sqrt(2 / Math.PI) / Math.sqrt(Number.MIN_VALUE),
    tolerance,
    "Y(0.5, MIN_VALUE)",
  );
  assert_close(
    cyl_neumann(-0.5, Number.MIN_VALUE),
    Math.sqrt(2 / Math.PI) * Math.sqrt(Number.MIN_VALUE),
    tolerance,
    "Y(-0.5, MIN_VALUE)",
  );
});

void test("keeps the phase of the asymptotic expansion at a huge argument", () => {
  for (const x of [1e5, 1e6, 1e15, 1e300]) {
    const envelope: number = Math.sqrt(2 / (Math.PI * x));
    const tolerance = { relative: 1e-13, absolute: 1e-13 * envelope };
    assert_close(
      cyl_neumann(0.5, x),
      -envelope * Math.cos(x),
      tolerance,
      `Y(0.5, ${x})`,
    );
    assert_close(
      cyl_neumann(-0.5, x),
      envelope * Math.sin(x),
      tolerance,
      `Y(-0.5, ${x})`,
    );
  }
});

void test("propagates NaN alongside an infinite argument", () => {
  assert.ok(Number.isNaN(cyl_neumann(NaN, Infinity)));
  assert.ok(Number.isNaN(cyl_neumann(Infinity, NaN)));
  assert.ok(Number.isNaN(cyl_neumann(Infinity, Infinity)));
});
