import assert from "node:assert/strict";
import { test } from "vitest";

import { Atomic } from "../internal/test/Atomic";
import { hash } from "./hash";

void test("hashes primitives, and objects through valueOf(), by value", () => {
  assert.equal(hash("ab"), hash("ab"));
  assert.equal(hash(new Date(5)), hash(new Date(5)));
  assert.notEqual(hash("ab"), hash("ba"));
  assert.notEqual(hash(true), hash(false));
  assert.equal(hash(1, 2), hash(1, 2));
  assert.notEqual(hash(1, 2), hash(2, 1));
});

void test("takes hashCode() of an object that has one", () => {
  assert.equal(hash(new Atomic(7)), 7);
  assert.equal(hash(new Atomic(7), 1), hash(new Atomic(7), 1));
  assert.notEqual(hash(new Atomic(7), 1), hash(new Atomic(8), 1));
});

void test("hashes other objects by identity", () => {
  const object: object = {};
  assert.equal(hash(object), hash(object));
  assert.notEqual(hash({}), hash({}));
  assert.notEqual(hash(null), hash(undefined));
});

void test("returns non-negative numbers", () => {
  for (const item of ["", "tstl", 0, -1, 3.5, true, null, undefined, {}])
    assert.ok(hash(item) >= 0);
  assert.ok(hash(1, "a", false, {}, null) >= 0);
});
