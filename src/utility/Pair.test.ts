import assert from "node:assert/strict";
import { test } from "vitest";

import { Atomic } from "../internal/test/Atomic";
import { Pair } from "./Pair";

void test("compares both members by value", () => {
  const x: Pair<Atomic, number> = new Pair(new Atomic(1), 2);
  assert.equal(x.equals(new Pair(new Atomic(1), 2)), true);
  assert.equal(x.equals(new Pair(new Atomic(2), 2)), false);
  assert.equal(x.equals(new Pair(new Atomic(1), 3)), false);
  assert.equal(x.hashCode(), new Pair(new Atomic(1), 2).hashCode());
  assert.notEqual(x.hashCode(), new Pair(new Atomic(1), 3).hashCode());
});

void test("orders by the first member, then by the second", () => {
  const x: Pair<number, number> = new Pair(1, 9);
  assert.equal(x.less(new Pair(2, 0)), true);
  assert.equal(new Pair(2, 0).less(x), false);
  assert.equal(x.less(new Pair(1, 10)), true);
  assert.equal(x.less(new Pair(1, 9)), false);
});
