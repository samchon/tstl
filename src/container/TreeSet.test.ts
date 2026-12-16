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

void test("compares twice more to confirm each element it erases", () => {
  const counter: { calls: number } = { calls: 0 };
  const create = (): TreeSet<number> => {
    const set: TreeSet<number> = new TreeSet((x: number, y: number) => {
      ++counter.calls;
      return x < y;
    });
    for (const key of [5, 3, 8, 1, 4, 7, 9, 2, 6]) set.insert(key);
    counter.calls = 0;
    return set;
  };

  assert.equal(create().erase(5), 1);
  assert.equal(counter.calls, 9);

  const set: TreeSet<number> = create();
  const it: TreeSet.Iterator<number> = set.find(5);
  counter.calls = 0;
  set.erase(it);
  assert.equal(counter.calls, 4);

  assert.equal(create().erase(10), 0);
  assert.equal(counter.calls, 7);
});
