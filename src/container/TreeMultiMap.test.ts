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
      seed,
      steps: 400,
    });
});

void test("compares twice more to confirm each entry it erases", () => {
  const counter: { calls: number } = { calls: 0 };
  const create = (): TreeMultiMap<number, number> => {
    const map: TreeMultiMap<number, number> = new TreeMultiMap(
      (x: number, y: number) => {
        ++counter.calls;
        return x < y;
      },
    );
    for (const key of [5, 3, 8, 1, 4, 7, 9, 2, 6]) map.emplace(key, key);
    counter.calls = 0;
    return map;
  };

  assert.equal(create().erase(5), 1);
  assert.equal(counter.calls, 18);

  const map: TreeMultiMap<number, number> = create();
  const it: TreeMultiMap.Iterator<number, number> = map.find(5);
  counter.calls = 0;
  map.erase(it);
  assert.equal(counter.calls, 8);
});
