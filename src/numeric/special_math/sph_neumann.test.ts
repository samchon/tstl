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

void test("diverges near zero and gives up on an infinite argument", () => {
  assert.equal(sph_neumann(0, 5e-324), -Infinity);
  assert.equal(sph_neumann(637, 1e-310), -Infinity);
  assert.ok(Number.isNaN(sph_neumann(NaN, Infinity)));
  assert.ok(Number.isNaN(sph_neumann(Infinity, NaN)));
  assert.ok(Number.isNaN(sph_neumann(1, Infinity)));
  assert.ok(Number.isNaN(sph_neumann(1, 1e15)));
});

void test("overflows at a negative degree where sqrt(π / (2x)) does", () => {
  // y_(-1)(x) = sin(x) / x IS 1, BUT THE ROUNDED cos(-π/2) LEAVES A HUGE Y
  assert.equal(sph_neumann(-1, 5e-324), -Infinity);
  assert.equal(sph_neumann(-1, 1e-310), -Infinity);
  assert.equal(sph_neumann(-2, 1e-310), Infinity);
  assert.equal(sph_neumann(-638, 5e-324), -Infinity);
  assert.ok(Number.isNaN(sph_neumann(-639, 1e-310)));
  // ABOVE x = 8.7e-309 THE SCALE IS FINITE
  assert_close(
    sph_neumann(-1, 8.8e-309),
    1,
    { relative: 1e-14 },
    "y(-1, 8.8e-309)",
  );
  // AN INTEGER ORDER n + 1/2 KEEPS THE ZERO OF cyl_neumann
  assert.ok(Object.is(sph_neumann(0.5, 1e-308), 0));
  assert.ok(Object.is(sph_neumann(-1.5, 1e-308), -0));
});
