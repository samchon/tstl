import assert from "node:assert/strict";
import { test } from "vitest";

import { exercise_associative_container } from "../../internal/test/exercise_associative_container";
import { FlatMultiSet } from "./FlatMultiSet";

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new FlatMultiSet<number>(),
      map: false,
      unique: false,
      ordered: true,
      stable: false,
      seed,
      steps: 400,
    });
});

void test("addresses elements by their index in key order", () => {
  const set: FlatMultiSet<number> = new FlatMultiSet([30, 10, 20, 10]);
  assert.deepEqual([set.nth(1).value, set.nth(3).value], [10, 30]);
  assert.ok(set.nth(1).next().equals(set.nth(2)));
  assert.ok(set.nth(4).equals(set.end()));
});
