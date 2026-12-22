import assert from "node:assert/strict";
import { test } from "vitest";

import { exercise_associative_container } from "../internal/test/exercise_associative_container";
import { TreeMultiMap } from "./TreeMultiMap";

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new TreeMultiMap<number, number>(),
      map: true,
      unique: false,
      ordered: true,
      stable: true,
      seed,
      steps: 400,
    });
});

void test("finds and erases a run of equal keys by its two bounds", () => {
  let comparisons: number = 0;
  const map: TreeMultiMap<number, number> = new TreeMultiMap(
    (x: number, y: number) => (++comparisons, x < y),
  );
  for (let i: number = 0; i < 1_000; ++i) map.emplace(i % 2, i);

  // A RED-BLACK TREE OF N NODES IS AT MOST 2 LOG2(N + 1) HIGH
  const height: number = 2 * Math.log2(1_001);
  comparisons = 0;
  assert.equal(map.count(1), 500);
  assert.ok(comparisons <= 2 * height, `count(1): ${comparisons}`);

  comparisons = 0;
  assert.equal(map.erase(1), 500);
  assert.ok(comparisons <= 2 * height, `erase(1): ${comparisons}`);
  assert.equal(map.erase(1), 0);
  assert.equal(map.size(), 500);
});

void test("tells a derived map which keys are equivalent", () => {
  class Derived extends TreeMultiMap<number, number> {
    public equivalent(x: number, y: number): boolean {
      return this._Key_eq(x, y);
    }
  }
  const map: Derived = new Derived();
  assert.equal(map.equivalent(1, 1), true);
  assert.equal(map.equivalent(1, 2), false);
  assert.equal(map.equivalent(2, 1), false);
});
