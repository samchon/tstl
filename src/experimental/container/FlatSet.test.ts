import assert from "node:assert/strict";
import { test } from "vitest";

import { exercise_associative_container } from "../../internal/test/exercise_associative_container";
import { FlatSet } from "./FlatSet";

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new FlatSet<number>(),
      map: false,
      unique: true,
      ordered: true,
      stable: false,
      seed,
      steps: 400,
    });
});

void test("addresses elements by their index in key order", () => {
  const set: FlatSet<number> = new FlatSet([30, 10, 20]);
  assert.deepEqual([set.nth(0).value, set.nth(2).value], [10, 30]);
  assert.ok(set.nth(1).next().equals(set.nth(2)));
  assert.ok(set.nth(3).equals(set.end()));
});
