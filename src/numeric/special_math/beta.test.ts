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
  assert_close(beta(0.25, 1), 4, tolerance, "B(0.25, 1)");
  assert_close(beta(1, 0.25), 4, tolerance, "B(1, 0.25)");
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
});

void test("continues analytically to negative arguments", () => {
  // B(x, y) = B(x + 1, y) (x + y) / x CARRIES x UP TO A POSITIVE VALUE
  const reference = (x: number, y: number): number => {
    let factor: number = 1;
    let z: number = x;
    for (; z < 0; ++z) factor *= (z + y) / z;
    return factor * beta(z, y);
  };
  const tolerance = { relative: 1e-12 };
  assert_close(beta(-0.5, 1.5), -Math.PI, tolerance, "B(-0.5, 1.5)");
  // Γ(x) IS SUBNORMAL, OR Γ(x + y) OVERFLOWS, WHERE B(x, y) IS NOT
  const cases: [number, number][] = [
    [-180.3, 0.7],
    [-200.25, 1.5],
    [-300.5, 2],
    [-300.5, 400.25],
    [-200.25, -100.5],
  ];
  for (const [x, y] of cases)
    assert_close(beta(x, y), reference(x, y), tolerance, `B(${x}, ${y})`);
});

void test("keeps its accuracy where one argument dwarfs the other", () => {
  const tolerance = { relative: 1e-13 };
  // B(n, z) = (n - 1)! / (z (z + 1) ... (z + n - 1))
  assert_close(beta(1, 1e16), 1e-16, tolerance, "B(1, 1e16)");
  assert_close(beta(1e16, 1), 1e-16, tolerance, "B(1e16, 1)");
  assert_close(
    beta(3, 1e7),
    2 / (1e7 * (1e7 + 1) * (1e7 + 2)),
    tolerance,
    "B(3, 1e7)",
  );
  // B(a, z) ~ Γ(a) z^-a, WHERE Γ(1/2) = √π AND Γ(-1/2) = -2√π
  const root: number = Math.sqrt(Math.PI);
  assert_close(beta(0.5, 1e300), root * 1e-150, tolerance, "B(0.5, 1e300)");
  assert_close(
    beta(-0.5, 1e300),
    -2 * root * 1e150,
    tolerance,
    "B(-0.5, 1e300)",
  );
  assert_close(
    beta(1e300, -0.5),
    -2 * root * 1e150,
    tolerance,
    "B(1e300, -0.5)",
  );
  assert.equal(beta(-2.5, 1e300), -Infinity);
});

void test("keeps a subnormal gamma value where it costs little", () => {
  // Γ(-170.6) = -2.08e-308, A FACTOR OF EVERY CASE, IS SUBNORMAL; REFERENCES
  // BY STIRLING'S SERIES, CHECKED AGAINST THE STIRLING RATIO
  const tolerance = { relative: 1e-14 };
  assert_close(
    beta(-170.6, 171.5),
    -1.848435681662474,
    tolerance,
    "B(-170.6, 171.5)",
  );
  assert_close(
    beta(171.5, -170.6),
    -1.848435681662474,
    tolerance,
    "B(171.5, -170.6)",
  );
  assert_close(
    beta(-85.3, -85.3),
    -6.316438891345316e50,
    tolerance,
    "B(-85.3, -85.3)",
  );
});

void test("keeps its accuracy at large arguments", () => {
  // B(n, m) = (1/n) Π i / (n + i) FOR 0 < i < m
  const reference = (n: number, m: number): number => {
    let value: number = 1 / n;
    for (let i: number = 1; i < m; ++i) value *= i / (n + i);
    return value;
  };
  const cases: [number, number, number][] = [
    [1000, 10, 5e-14],
    [10_000, 20, 5e-14],
    [1_000_000, 30, 5e-14],
    [500, 100, 2e-13],
    [200, 200, 2e-13],
  ];
  for (const [n, m, relative] of cases) {
    const expected: number = reference(n, m);
    assert_close(beta(n, m), expected, { relative }, `B(${n}, ${m})`);
    assert_close(beta(m, n), expected, { relative }, `B(${m}, ${n})`);
  }
  // Γ(-299.5) Γ(300.5) = π / sin(-299.5π)
  const tolerance = { relative: 1e-14 };
  assert_close(beta(-299.5, 300.5), Math.PI, tolerance, "B(-299.5, 300.5)");
  assert_close(beta(300.5, -299.5), Math.PI, tolerance, "B(300.5, -299.5)");
});

void test("keeps the range at tiny and huge arguments", () => {
  // B(x, y) ~ 1/x + 1/y AS BOTH VANISH
  const tolerance = { relative: 1e-15 };
  assert_close(beta(1e-200, 1e-200), 2e200, tolerance, "B(1e-200, 1e-200)");
  assert_close(beta(1e-200, 5), 1e200, tolerance, "B(1e-200, 5)");
  assert_close(beta(-1e-200, 2e-200), -5e199, tolerance, "B(-1e-200, 2e-200)");
  assert_close(beta(-1e-308, 0.25), -1e308, tolerance, "B(-1e-308, 0.25)");
  assert.equal(beta(1e308, 1e308), 0);
  assert.equal(beta(Infinity, 2), 0);
  assert.equal(beta(2, Infinity), 0);
  assert.equal(beta(Infinity, Infinity), 0);
  assert.ok(Number.isNaN(beta(Infinity, 0)));
  assert.ok(Number.isNaN(beta(Infinity, -0.5)));
  assert.ok(Number.isNaN(beta(-Infinity, 2)));
});

void test("follows the poles of the gamma values", () => {
  // B(x, y) ~ 1/x AS x -> 0
  assert.equal(beta(0, 2), Infinity);
  assert.equal(beta(-0, 2), -Infinity);
  assert.equal(beta(2, -0), -Infinity);
  // 1 / Γ(x + y) VANISHES AT ITS POLES, WITHOUT ONE IN Γ(x) OR Γ(y)
  assert.ok(beta(-200.5, 1.5) === 0);
  assert.ok(beta(-0.3, -0.7) === 0);
  // AT A POLE OF Γ(x) THE TWO SIDES DIFFER IN SIGN
  assert.ok(Number.isNaN(beta(-1, 2.5)));
  assert.ok(Number.isNaN(beta(0, 0)));
  assert.ok(Number.isNaN(beta(0, -1)));
});

void test("propagates NaN", () => {
  assert.ok(Number.isNaN(beta(NaN, 1)));
  assert.ok(Number.isNaN(beta(0, NaN)));
  assert.ok(Number.isNaN(beta(NaN, 0)));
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
