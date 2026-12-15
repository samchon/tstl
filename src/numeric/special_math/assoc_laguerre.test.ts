import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../../exception/InvalidArgument";
import { assert_close } from "../../internal/test/assert_close";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { assoc_laguerre } from "./assoc_laguerre";

void test("matches the expanded polynomials", () => {
  assert.equal(assoc_laguerre(0, 3, 2), 1);
  assert.equal(assoc_laguerre(1, 3, 2), 2);
  // L_2^(1)(x) = x²/2 - 3x + 3; L_n^(m)(0) = C(n + m, n)
  assert.equal(assoc_laguerre(2, 1, 1), 0.5);
  assert.equal(assoc_laguerre(3, 2, 0), 10);
});

void test("reaches high degrees without recursion", () => {
  assert.equal(assoc_laguerre(20_000, 0, 0), 1);
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("assoc_laguerre"))
    assert_close(
      assoc_laguerre(args[0], args[1], args[2]),
      expected,
      special_math_fixture.TOLERANCE,
      `L(${args})`,
    );
});

void test("rejects a negative degree or order", () => {
  assert.throws(() => assoc_laguerre(-1, 0, 0), InvalidArgument);
  assert.throws(() => assoc_laguerre(0, -1, 0), InvalidArgument);
});
