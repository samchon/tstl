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

void test("orders by the second member when the first are equivalent but not equal", () => {
  // NEITHER VERSION PRECEDES THE OTHER WITHIN ONE MAJOR NUMBER
  class Version {
    public constructor(
      public readonly major: number,
      public readonly minor: number,
    ) {}
    public equals(obj: Version): boolean {
      return this.major === obj.major && this.minor === obj.minor;
    }
    public less(obj: Version): boolean {
      return this.major < obj.major;
    }
    public hashCode(): number {
      return this.major;
    }
  }
  const x: Pair<Version, number> = new Pair(new Version(1, 5), 1);
  const y: Pair<Version, number> = new Pair(new Version(1, 0), 2);
  assert.deepEqual([x.less(y), y.less(x)], [true, false]);
});
