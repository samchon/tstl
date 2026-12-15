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

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("sph_neumann"))
    assert_close(
      sph_neumann(args[0], args[1]),
      expected,
      special_math_fixture.TOLERANCE,
      `y(${args})`,
    );
});

void test("rejects a nonpositive argument", () => {
  assert.throws(() => sph_neumann(0, 0), InvalidArgument);
});
