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

void test("vanishes at an infinite argument and rejects a negative one", () => {
  assert.equal(cyl_neumann(1, Infinity), 0);
  assert.ok(Number.isNaN(cyl_neumann(1, NaN)));
  assert.ok(Number.isNaN(cyl_neumann(NaN, 1)));
  assert.throws(() => cyl_neumann(1, -1), InvalidArgument);
  for (const x of [0, -1])
    assert.ok(Number.isNaN(cyl_neumann(NaN, x)), `Y(NaN, ${x})`);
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

void test("matches reference values where the recurrences run long", () => {
  // mpmath AT 60 DIGITS, ON THE DOUBLE ARGUMENTS
  const cases: [number, number, number][] = [
    [1000, 1e6, -4.7838693350932726e-4],
    [700, 200, -2.091705122321251e292],
    [8.5, 4 * Math.PI, 0.25708654342822435],
  ];
  for (const [v, x, expected] of cases)
    assert_close(
      cyl_neumann(v, x),
      expected,
      { relative: 2e-15 },
      `Y(${v}, ${x})`,
    );
});

void test("overflows with the sign of the limit where the recurrence rescales", () => {
  // Y_v(x) TENDS TO -Infinity AS v GROWS; Y_(-v) = sin(vπ) J_v + cos(vπ) Y_v
  for (const [v, x] of [
    [1000, 200],
    [2000, 200],
    [-1000.25, 200],
    [150.5, 0.5],
    [10.5, 1e-40],
    [200.5, 1e-5],
  ])
    assert.equal(cyl_neumann(v, x), -Infinity, `Y(${v}, ${x})`);
});

void test("matches reference values of the series at tiny arguments", () => {
  // mpmath AT 60 DIGITS, ON THE DOUBLE ARGUMENTS
  const cases: [number, number, number][] = [
    [2.5, 2e-123, -1.338093087114578e307],
    [-2.5, 2e-123, 9.515328619481447e-309],
    [2, 1e-17, -1.2732395447351625e34],
    [3, 1e-17, -5.0929581789406496e51],
    [0.1, 1e-315, -1.026346016142518e32],
    [-0.1, 1e-315, -9.761130666259124e31],
  ];
  for (const [v, x, expected] of cases)
    assert_close(
      cyl_neumann(v, x),
      expected,
      { relative: 1e-15 },
      `Y(${v}, ${x})`,
    );
});

void test("follows the series below x = 1 beyond the largest int", () => {
  // THE EVALUATION REFUSES SUCH AN ORDER, WHERE Y_v OVERFLOWS
  for (const v of [3e9, 3e9 + 0.5, 3e9 + 0.25, -3e9 - 0.25])
    assert.equal(cyl_neumann(v, 0.5), -Infinity, `Y(${v}, 0.5)`);
});

void test("gives up where a recurrence would take a million steps", () => {
  assert.ok(Number.isNaN(cyl_neumann(1e6 + 0.5, 1.5)));
  assert.ok(Number.isNaN(cyl_neumann(1.5e6, 1e4)));
});

void test("gives up before the continued fraction runs about x terms", () => {
  // THE RECURRENCE WOULD TAKE 5e6 STEPS, AND CF1 ABOUT 4e8 TERMS, WHICH TOOK
  // 1.2 s WHEN IT RAN FIRST
  const start: number = performance.now();
  assert.ok(Number.isNaN(cyl_neumann(5e6, 4e8)));
  assert.ok(Number.isNaN(cyl_neumann(5e6 + 0.5, 4e8)));
  assert.ok(performance.now() - start < 500);
});

void test("returns NaN at a NaN argument without iterating", () => {
  // A NaN x PASSES EVERY RANGE TEST, AND THE CONTINUED FRACTION CF1 WOULD RUN
  // ITS 1e8 TERMS: EACH CALL TOOK ABOUT 2 s BEFORE THE GUARD
  const start: number = performance.now();
  for (const v of [2, -2.5, 20.5])
    assert.ok(Number.isNaN(cyl_neumann(v, NaN)), `Y(${v}, NaN)`);
  assert.ok(performance.now() - start < 1000);
});

void test("survives a ratio of the continued fractions that cancels to zero", () => {
  // Y_(-1/2) VANISHES AT 7π, WHERE THE RATIO Y_u / J_u OF THE EVALUATION
  // ROUNDS TO EXACTLY ZERO; THE VALUE BY mpmath AT 60 DIGITS
  const x: number = 21.991148575128552;
  assert_close(
    cyl_neumann(18.5, x),
    0.10777414401931458,
    { relative: 2e-15 },
    `Y(18.5, ${x})`,
  );
});

void test("sums the series past the pole of an order next to an integer", () => {
  // THE TERM WITH THE LEAST DENOMINATOR k(k - v) OUTGROWS THE ONES BEFORE IT;
  // THE VALUES BY mpmath AT 60 DIGITS
  const cases: [number, number, number][] = [
    [10.000000000000002, 0.95, -202573077.7],
    [10.000000001776357, 0.95, -202573078.785],
    [8.000000000000002, 0.3, -6279815900.1],
  ];
  for (const [v, x, expected] of cases)
    assert_close(
      cyl_neumann(v, x),
      expected,
      { relative: 1e-9 },
      `Y(${v}, ${x})`,
    );
});

void test("keeps a tiny order where the square of x/2 underflows", () => {
  // THE SERIES FOR Y WOULD CANCEL TO ZERO; THE VALUE BY mpmath AT 60 DIGITS
  assert_close(
    cyl_neumann(1e-20, 1e-200),
    -293.2480438468798,
    { relative: 1e-15 },
    "Y(1e-20, 1e-200)",
  );
});

void test("takes its limits at zero", () => {
  for (const v of [0, 0.5, 3, Infinity])
    assert.equal(cyl_neumann(v, 0), -Infinity, `Y(${v}, 0)`);
  // Y_(-n) = (-1)^n Y_n
  assert.equal(cyl_neumann(-2, 0), -Infinity);
  assert.equal(cyl_neumann(-3, 0), Infinity);
  // Y_(-v) = cos(vπ) Y_v + sin(vπ) J_v, WHERE J_v VANISHES
  assert.equal(cyl_neumann(-0.25, 0), -Infinity);
  assert.equal(cyl_neumann(-0.75, 0), Infinity);
  assert.equal(cyl_neumann(-1.5, 0), 0);
  assert.ok(Number.isNaN(cyl_neumann(-Infinity, 0)));
});
