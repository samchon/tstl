import assert from "node:assert/strict";
import { test } from "vitest";

import { exercise_associative_container } from "../internal/test/exercise_associative_container";
import { Pair } from "../utility/Pair";
import { TreeMap } from "./TreeMap";

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new TreeMap<number, number>(),
      map: true,
      unique: true,
      ordered: true,
      stable: true,
      seed,
      steps: 400,
    });
});

void test("tells a derived map which keys are equivalent", () => {
  class Derived extends TreeMap<number, number> {
    public equivalent(x: number, y: number): boolean {
      return this._Key_eq(x, y);
    }
  }
  const map: Derived = new Derived();
  assert.equal(map.equivalent(1, 1), true);
  assert.equal(map.equivalent(1, 2), false);
  assert.equal(map.equivalent(2, 1), false);
});

void test("keeps the ordering that value_comp() returned before a swap", () => {
  const ascending: TreeMap<number, string> = new TreeMap<number, string>(
    (x, y) => x < y,
  );
  const descending: TreeMap<number, string> = new TreeMap<number, string>(
    (x, y) => x > y,
  );
  const comp: ReturnType<typeof ascending.value_comp> = ascending.value_comp();
  ascending.swap(descending);

  const [one, two] = [new Pair(1, ""), new Pair(2, "")];
  assert.equal(comp(one, two), true);
  assert.equal(ascending.value_comp()(one, two), false);
});
