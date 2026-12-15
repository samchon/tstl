import assert from "node:assert/strict";
import { test } from "vitest";

import { Atomic } from "../internal/test/Atomic";
import { equal_to } from "./equal_to";

void test("compares values, through equals() when an object has one", () => {
  assert.equal(equal_to(1, 1), true);
  assert.equal(equal_to(1, 2), false);
  assert.equal(equal_to(new Atomic(1), new Atomic(1)), true);
  assert.equal(equal_to(new Atomic(1), new Atomic(2)), false);
});

void test("compares through valueOf(), else objects by reference", () => {
  assert.equal(equal_to(new Date(1), new Date(1)), true);
  assert.equal(equal_to(new Date(1), new Date(2)), false);
  const object: object = {};
  assert.equal(equal_to(object, object), true);
  assert.equal(equal_to({}, {}), false);
  assert.equal(equal_to<unknown>(null, null), true);
  assert.equal(equal_to<unknown>(null, undefined), false);
});
