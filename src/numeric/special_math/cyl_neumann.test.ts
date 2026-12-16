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

void test("overflows to a zero at an integer order", () => {
  assert.ok(Object.is(cyl_neumann(200, 1), 0));
  assert.ok(Object.is(cyl_neumann(2, 1e-200), -0));
  assert.ok(Object.is(cyl_neumann(1, 1e-320), 0));
  assert.ok(Number.isNaN(cyl_neumann(0, 5e-324)));
  // ALSO AT x >= 2 WHILE (x/2)^(|v| + 200) STAYS FINITE
  assert.ok(Object.is(cyl_neumann(200, 3), 0));
  assert.ok(Object.is(cyl_neumann(300, 5), -0));
  assert.ok(Object.is(cyl_neumann(-637, 2), -0));
  assert.equal(cyl_neumann(300, 10), -Infinity);
  assert.equal(cyl_neumann(638, 1e-300), -Infinity);
  // Y_(-200.5) = J_200.5, WHICH UNDERFLOWS; ITS cos(200.5π) Y_200.5 TERM IS 0 · ∞
  assert.equal(cyl_neumann(-200.5, 1), 0);
});

void test("takes a failed evaluation near zero from the first kind", () => {
  assert.equal(cyl_neumann(0.5, 1e-310), -7.97884560802847e154);
  assert.equal(cyl_neumann(2.5, 1e-310), -Infinity);
  assert.equal(cyl_neumann(-3.3, 1e-300), Infinity);
  // UP TO |v| < 637.6332191019412
  assert.equal(cyl_neumann(637.5, 1e-310), -Infinity);
  assert.ok(Number.isNaN(cyl_neumann(637.9, 1e-310)));
  assert_close(
    cyl_neumann(0.9, 1e-310),
    -6.347518247734274e278,
    { relative: 1e-14 },
    "Y(0.9, 1e-310)",
  );
  assert_close(
    cyl_neumann(-0.9, 1e-310),
    6.036848591810076e278,
    { relative: 1e-14 },
    "Y(-0.9, 1e-310)",
  );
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
  assert.ok(Number.isNaN(cyl_neumann(1, Infinity)));
  assert.ok(Number.isNaN(cyl_neumann(1, 1e15)));
  assert.ok(Number.isNaN(cyl_neumann(1, NaN)));
  assert.ok(Number.isNaN(cyl_neumann(NaN, 1)));
  assert.ok(Number.isNaN(cyl_neumann(Infinity, NaN)));
  assert.ok(Number.isNaN(cyl_neumann(NaN, Infinity)));
  assert.throws(() => cyl_neumann(1, 0), InvalidArgument);
});

void test("gives up on an infinite order or one out of reach", () => {
  assert.ok(Number.isNaN(cyl_neumann(Infinity, 2.5)));
  // THE RECURRENCES WOULD TAKE 1e300 STEPS
  assert.ok(Number.isNaN(cyl_neumann(1e300, 2.5)));
  assert.ok(Number.isNaN(cyl_neumann(-Infinity, 2.5)));
});
