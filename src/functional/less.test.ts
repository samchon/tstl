import assert from "node:assert/strict";
import { test } from "vitest";

import { Atomic } from "../internal/test/Atomic";
import { get_uid } from "./get_uid";
import { less } from "./less";

void test("orders values, through less() when an object has one", () => {
  assert.equal(less(1, 2), true);
  assert.equal(less(2, 1), false);
  assert.equal(less("a", "b"), true);
  assert.equal(less(new Date(1), new Date(2)), true);
  assert.equal(less(new Date(2), new Date(1)), false);
  assert.equal(less(new Atomic(1), new Atomic(2)), true);
  assert.equal(less(new Atomic(2), new Atomic(1)), false);
  assert.equal(less(new Atomic(1), new Atomic(1)), false);
});

void test("orders other objects by their unique identifiers", () => {
  const x: object = {};
  const y: object = {};
  assert.ok(get_uid(x) < get_uid(y));
  assert.equal(less(x, y), true);
  assert.equal(less(y, x), false);
  assert.equal(less(x, x), false);
});
