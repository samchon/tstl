import assert from "node:assert/strict";
import { test } from "vitest";

import { exercise_associative_container } from "../../internal/test/exercise_associative_container";
import { Pair } from "../../utility/Pair";
import { FlatMap } from "./FlatMap";

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new FlatMap<number, number>(),
      map: true,
      unique: true,
      ordered: true,
      stable: false,
      seed,
      steps: 400,
    });
});

void test("addresses elements by their index in key order", () => {
  const map: FlatMap<number, string> = new FlatMap();
  map.push(new Pair(30, "c"), new Pair(10, "a"), new Pair(20, "b"));
  assert.deepEqual([map.nth(0).second, map.nth(2).first], ["a", 30]);
  assert.ok(map.nth(1).next().equals(map.nth(2)));
  assert.ok(map.nth(3).equals(map.end()));
});

void test("moves the absent entries of a merged map and keeps the others", () => {
  const target: FlatMap<number, string> = new FlatMap([
    new Pair(2, "two"),
    new Pair(5, "five"),
  ]);
  const source: FlatMap<number, string> = new FlatMap([
    new Pair(1, "I"),
    new Pair(2, "II"),
    new Pair(9, "IX"),
  ]);
  const moved = source.find(9).value;
  target.merge(source);
  assert.deepEqual(
    [...target].map((entry) => [entry.first, entry.second]),
    [
      [1, "I"],
      [2, "two"],
      [5, "five"],
      [9, "IX"],
    ],
  );
  assert.deepEqual(
    [...source].map((entry) => [entry.first, entry.second]),
    [[2, "II"]],
  );
  assert.equal(target.find(9).value, moved);

  target.merge(target);
  assert.equal(target.size(), 4);
});
