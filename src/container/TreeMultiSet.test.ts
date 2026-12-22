import assert from "node:assert/strict";
import { test } from "vitest";

import { exercise_associative_container } from "../internal/test/exercise_associative_container";
import { TreeMultiSet } from "./TreeMultiSet";

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new TreeMultiSet<number>(),
      map: false,
      unique: false,
      ordered: true,
      stable: true,
      seed,
      steps: 400,
    });
});

void test("tells a derived set which keys are equivalent", () => {
  class Derived extends TreeMultiSet<number> {
    public equivalent(x: number, y: number): boolean {
      return this._Key_eq(x, y);
    }
  }
  const set: Derived = new Derived();
  assert.equal(set.equivalent(1, 1), true);
  assert.equal(set.equivalent(1, 2), false);
  assert.equal(set.equivalent(2, 1), false);
});
