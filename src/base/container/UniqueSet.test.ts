import assert from "node:assert/strict";
import { test } from "vitest";

import { HashSet } from "../../container/HashSet";
import { TreeSet } from "../../container/TreeSet";
import { FlatSet } from "../../experimental/container/FlatSet";
import { UniqueSet } from "./UniqueSet";

/** A unique set of any kind, whose self-referential parameters close over it. */
interface Set_ extends UniqueSet<number, Set_, Iterator, Reverse> {}
interface Iterator extends UniqueSet.Iterator<
  number,
  Set_,
  Iterator,
  Reverse
> {}
interface Reverse extends UniqueSet.ReverseIterator<
  number,
  Set_,
  Iterator,
  Reverse
> {}

const SETS: Array<new (items: number[]) => Set_> = [HashSet, TreeSet, FlatSet];
const NAMES = new Map<unknown, string>([
  [HashSet, "std.HashSet"],
  [TreeSet, "std.TreeSet"],
  [FlatSet, "std.experimental.FlatSet"],
]);

void test("extracts a key, or names the missing one", () => {
  for (const Set of SETS) {
    const set = new Set([1, 2]);
    assert.equal(set.extract(1), 1);
    assert.equal(set.has(1), false);
    assert.throws(() => set.extract(1), {
      name: "OutOfRange",
      message: `Error on ${NAMES.get(
        Set,
      )}.extract(): unable to find the matched key -> 1`,
    });
  }
});

void test("extracts the element of an iterator, and nothing for one without", () => {
  for (const Set of SETS) {
    const set = new Set([1, 2]);
    const it = set.find(2);
    assert.ok(set.extract(it) === it);
    assert.deepEqual([set.size(), set.has(2)], [1, false]);

    assert.ok(set.extract(it).equals(set.end()));
    assert.ok(set.extract(set.end()).equals(set.end()));
    assert.equal(set.size(), 1);
  }
});
