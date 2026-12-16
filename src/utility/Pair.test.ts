import assert from "node:assert/strict";
import { test } from "vitest";

import { Atomic } from "../internal/test/Atomic";
import { truthy } from "../internal/test/truthy";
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

void test("compares the second members unless equal_to returns false", () => {
  // AN UNTYPED equals() THAT RETURNS 0 READS AS EQUAL FIRST MEMBERS
  const x: Pair<Loose, number> = new Pair(new Loose(2), 1);
  const y: Pair<Loose, number> = new Pair(new Loose(1), 2);
  assert.equal(x.less(y), true);
  assert.equal(y.less(x), false);
});

class Loose {
  public readonly equals: (obj: Loose) => boolean = truthy(() => 0);

  public constructor(public readonly value: number) {}

  public less(obj: Loose): boolean {
    return this.value < obj.value;
  }

  public hashCode(): number {
    return this.value;
  }
}
