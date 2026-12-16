import assert from "node:assert/strict";
import { test } from "vitest";

import { Hasher } from "../internal/functional/Hasher";
import { exercise_associative_container } from "../internal/test/exercise_associative_container";
import { HashSet } from "./HashSet";

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new HashSet<number>(),
      map: false,
      unique: true,
      ordered: false,
      seed,
      steps: 400,
    });
});

void test("fails on its first hash when given a null hash function", () => {
  const hasher: Hasher<number> = null!;
  const set: HashSet<number> = new HashSet(hasher);
  assert.equal(set.size(), 0);
  assert.throws(() => set.insert(1), {
    name: "TypeError",
    message: "this.hash_function(...) is not a function",
  });
  assert.throws(() => new HashSet([1], hasher), {
    name: "TypeError",
    message: "this.hash_function(...) is not a function",
  });
});
