import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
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

void test("orders objects frozen, without a prototype or of another realm", () => {
  const objects: object[] = [
    Object.freeze({}),
    Object.create(null),
    runInNewContext("({})"),
  ];
  for (const obj of objects) get_uid(obj);
  assert.equal(less(objects[0], objects[1]), true);
  assert.equal(less(objects[2], objects[1]), false);

  const lesser: object = runInNewContext("({ less: () => true })");
  assert.equal(less(lesser, objects[0]), true);
});

void test("orders other objects by their unique identifiers", () => {
  const x: object = {};
  const y: object = {};
  assert.ok(get_uid(x) < get_uid(y));
  assert.equal(less(x, y), true);
  assert.equal(less(y, x), false);
  assert.equal(less(x, x), false);
});
