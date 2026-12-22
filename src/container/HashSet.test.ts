import assert from "node:assert/strict";
import { test } from "vitest";

import { exercise_associative_container } from "../internal/test/exercise_associative_container";
import { HashSet } from "./HashSet";

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new HashSet<number>(),
      map: false,
      unique: true,
      ordered: false,
      stable: true,
      seed,
      steps: 400,
    });
});

void test("merges by one hash an element, comparing equal hashes only", () => {
  let hashes: number = 0;
  let comparisons: number = 0;
  const target: HashSet<number> = new HashSet(
    (key) => {
      ++hashes;
      return key;
    },
    (x, y) => {
      ++comparisons;
      return x === y;
    },
  );
  target.push(1, 2, 3);
  const source: HashSet<number> = new HashSet([3, 4, 5, 13]);

  hashes = 0;
  comparisons = 0;
  target.merge(source);
  assert.deepEqual([hashes, comparisons], [4, 1]);
  assert.deepEqual([...target], [1, 2, 3, 4, 5, 13]);
  assert.deepEqual([...source], [3]);
});
