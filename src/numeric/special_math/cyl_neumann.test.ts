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
    assert_close(cyl_neumann(0.5, x), -envelope * Math.cos(x), tolerance, `Y(0.5, ${x})`);
    assert_close(cyl_neumann(-0.5, x), envelope * Math.sin(x), tolerance, `Y(-0.5, ${x})`);
    assert_close(
      cyl_neumann(1.5, x),
      -envelope * (Math.cos(x) / x + Math.sin(x)),
      tolerance,
      `Y(1.5, ${x})`,
    );
  }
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
  assert.throws(() => cyl_neumann(1, 0), InvalidArgument);
});
