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

void test("merges two interleaved sets in linear comparisons", () => {
  const length: number = 1_000;
  const evens: number[] = Array.from({ length }, (_, i) => 2 * i);
  let comparisons: number = 0;
  const comp = (x: number, y: number): boolean => (++comparisons, x < y);

  const target: FlatSet<number> = new FlatSet(evens, comp);
  const source: FlatSet<number> = new FlatSet(
    evens.map((x) => x + 1),
    comp,
  );
  comparisons = 0;
  target.merge(source);
  assert.ok(comparisons <= 5 * length, String(comparisons));
  assert.deepEqual(
    [...target],
    Array.from({ length: 2 * length }, (_, i) => i),
  );
  assert.ok(source.empty());
});

void test("merges by its own order, and keeps the order of the source", () => {
  const fold = (x: string, y: string): boolean =>
    x.toLowerCase() < y.toLowerCase();
  const target: FlatSet<string> = new FlatSet(["b"], fold);
  const source: FlatSet<string> = new FlatSet(
    ["A", "B", "C", "a", "b", "c", "d"],
    (x, y) => x > y,
  );
  target.merge(source);
  assert.deepEqual([...target], ["a", "b", "c", "d"]);
  assert.deepEqual([...source], ["b", "C", "B", "A"]);
});

void test("tells the overriding handlers which elements a merge moved", () => {
  class Watched extends FlatSet<number> {
    public readonly events: Array<[name: string, first: number, last: number]> =
      [];

    protected _Handle_insert(
      first: FlatSet.Iterator<number>,
      last: FlatSet.Iterator<number>,
    ): void {
      this.events.push(["insert", first.index(), last.index()]);
    }

    protected _Handle_erase(
      first: FlatSet.Iterator<number>,
      last: FlatSet.Iterator<number>,
    ): void {
      this.events.push(["erase", first.index(), last.index()]);
    }
  }
  const target: Watched = new Watched();
  const source: Watched = new Watched();
  target.push(2, 5);
  source.push(1, 2, 3, 4, 9);
  target.events.length = 0;
  source.events.length = 0;

  target.merge(source);
  assert.deepEqual([...target], [1, 2, 3, 4, 5, 9]);
  assert.deepEqual([...source], [2]);
  assert.deepEqual(target.events, [
    ["insert", 0, 1],
    ["insert", 2, 4],
    ["insert", 5, 6],
  ]);
  assert.deepEqual(source.events, [
    ["erase", 2, 5],
    ["erase", 0, 1],
  ]);
});
