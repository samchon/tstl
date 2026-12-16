import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../../exception/InvalidArgument";
import { assert_close } from "../../internal/test/assert_close";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { sph_bessel } from "./sph_bessel";

void test("matches the closed forms of the first degrees", () => {
  for (const x of [0.5, 3, 40]) {
    const tolerance = { relative: 1e-13, absolute: 1e-15 };
    assert_close(sph_bessel(0, x), Math.sin(x) / x, tolerance, `j(0, ${x})`);
    assert_close(
      sph_bessel(1, x),
      Math.sin(x) / (x * x) - Math.cos(x) / x,
      tolerance,
      `j(1, ${x})`,
    );
  }
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("sph_bessel"))
    assert_close(
      sph_bessel(args[0], args[1]),
      expected,
      special_math_fixture.TOLERANCE,
      `j(${args})`,
    );
});

void test("rejects a nonpositive argument", () => {
  assert.throws(() => sph_bessel(0, 0), InvalidArgument);
  assert.throws(() => sph_bessel(0, -1), InvalidArgument);
});

void test("gives up on an infinite argument", () => {
  assert.ok(Number.isNaN(sph_bessel(1, Infinity)));
  assert.ok(Number.isNaN(sph_bessel(1, 1e15)));
  assert.ok(Number.isNaN(sph_bessel(NaN, Infinity)));
  assert.ok(Number.isNaN(sph_bessel(Infinity, NaN)));
  // J_(-100.5) IS Infinity FROM 1e15, BUT sqrt(π / (2x)) IS 0 AT Infinity
  assert.equal(sph_bessel(-101, 1e15), Infinity);
  assert.ok(Number.isNaN(sph_bessel(-101, Infinity)));
});
