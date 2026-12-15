import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../../exception/InvalidArgument";
import { assert_close } from "../../internal/test/assert_close";
import { special_math_fixture } from "../../internal/test/special_math_fixture";
import { hermite } from "./hermite";

void test("matches the expanded polynomials", () => {
  assert.equal(hermite(0, 5), 1);
  assert.equal(hermite(1, 5), 10);
  // H_10(x) = 1024x^10 - 23040x^8 + 161280x^6 - 403200x^4 + 302400x^2 - 30240
  assert.equal(hermite(10, 3), -3093984);
  assert.equal(hermite(2.9, 1), hermite(2, 1));
});

void test("reaches high degrees without recursion", () => {
  assert.equal(hermite(20_001, 0), 0);
});

void test("matches the Boost.Math fixture", () => {
  for (const { args, expected } of special_math_fixture("hermite"))
    assert_close(hermite(args[0], args[1]), expected, special_math_fixture.TOLERANCE, `H(${args})`);
});

void test("rejects a negative degree", () => {
  assert.throws(() => hermite(-1, 0), InvalidArgument);
});
