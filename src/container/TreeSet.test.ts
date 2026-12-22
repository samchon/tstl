import assert from "node:assert/strict";
import { test } from "vitest";

import { exercise_associative_container } from "../internal/test/exercise_associative_container";
import { TreeSet } from "./TreeSet";

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new TreeSet<number>(),
      map: false,
      unique: true,
      ordered: true,
      seed,
      steps: 400,
    });
});

void test("compares once per level to find an element, and never to erase it", () => {
  let comparisons: number = 0;
  const set: TreeSet<number> = new TreeSet(
    (x: number, y: number) => (++comparisons, x < y),
  );
  for (let key: number = 0; key < 1_000; ++key) set.insert(2 * key);

  // A RED-BLACK TREE OF N NODES IS AT MOST 2 LOG2(N + 1) HIGH
  const height: number = 2 * Math.log2(1_001);
  for (const key of [0, 999, 1_000, 1_998, 1_999]) {
    comparisons = 0;
    assert.equal(set.has(key), key % 2 === 0);
    assert.ok(comparisons <= height + 1, `has(${key}): ${comparisons}`);
  }

  const it: TreeSet.Iterator<number> = set.find(500);
  comparisons = 0;
  set.erase(it);
  set.erase(set.begin(), set.begin().next().next().next());
  assert.equal(comparisons, 0);
  assert.equal(set.size(), 996);

  assert.equal(set.erase(700), 1);
  assert.ok(comparisons <= height + 1, `erase(700): ${comparisons}`);
});

void test("keeps the ordering that value_comp() returned before a swap", () => {
  const ascending: TreeSet<number> = new TreeSet<number>((x, y) => x < y);
  const descending: TreeSet<number> = new TreeSet<number>((x, y) => x > y);
  const comp: (x: number, y: number) => boolean = ascending.value_comp();
  ascending.swap(descending);

  assert.equal(comp(1, 2), true);
  assert.equal(ascending.value_comp()(1, 2), false);
});

void test("tells a derived set which keys are equivalent", () => {
  class Derived extends TreeSet<number> {
    public equivalent(x: number, y: number): boolean {
      return this._Key_eq(x, y);
    }
  }
  const set: Derived = new Derived();
  assert.equal(set.equivalent(1, 1), true);
  assert.equal(set.equivalent(1, 2), false);
  assert.equal(set.equivalent(2, 1), false);
});
