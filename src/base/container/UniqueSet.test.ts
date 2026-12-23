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

void test("extracts the element of a tree set's iterator without a search", () => {
  let comparisons: number = 0;
  const set: TreeSet<number> = new TreeSet(
    Array.from({ length: 100 }, (_, i) => i),
    (x, y) => (++comparisons, x < y),
  );
  const it: TreeSet.Iterator<number> = set.find(50);
  comparisons = 0;
  assert.ok(set.extract(it) === it);
  assert.equal(comparisons, 0);
  assert.deepEqual([set.size(), set.has(50)], [99, false]);
});

void test("refuses an iterator whose key another element holds", () => {
  for (const Set of [HashSet, TreeSet] as typeof SETS) {
    const set = new Set([1, 2]);
    const erased = set.find(2);
    set.erase(erased);
    set.insert(2);
    const foreign = new Set([2]).begin();
    for (const it of [erased, foreign])
      assert.throws(() => set.extract(it), { name: "InvalidArgument" });
    assert.ok(set.extract(new Set([3]).begin()).equals(set.end()));
    assert.deepEqual(sorted(set), [1, 2]);
  }
});

void test("extracts nothing by an iterator that clear invalidated", () => {
  for (const Set of [HashSet, TreeSet] as typeof SETS) {
    const set = new Set([1, 2]);
    const it = set.find(2);
    set.clear();
    assert.ok(set.extract(it).equals(set.end()));
    assert.equal(set.size(), 0);

    set.insert(2);
    assert.throws(() => set.extract(it), { name: "InvalidArgument" });
    assert.deepEqual([...set], [2]);
  }
});

void test("merges the absent keys and leaves the others", () => {
  for (const Set of SETS) {
    const target = new Set([2, 5, 6]);
    const source = new Set([1, 2, 3, 9]);
    target.merge(source);
    assert.deepEqual(sorted(target), [1, 2, 3, 5, 6, 9]);
    assert.deepEqual([...source], [2]);

    target.merge(target);
    assert.equal(target.size(), 6);
  }
});

void test("merges by the inherited merge()", () => {
  // THE SETS OF TSTL OVERRIDE IT, BUT A SET DERIVED ELSEWHERE INHERITS IT
  for (const Set of SETS) {
    const target = new Set([2, 5, 6]);
    const source = new Set([1, 2, 3, 9]);
    UniqueSet.prototype.merge.call(target, source);
    assert.deepEqual(sorted(target), [1, 2, 3, 5, 6, 9]);
    assert.deepEqual([...source], [2]);

    UniqueSet.prototype.merge.call(target, target);
    assert.equal(target.size(), 6);
  }
});

void test("takes over the nodes of a merged tree or hash set", () => {
  for (const Set of [HashSet, TreeSet] as typeof SETS) {
    const target = new Set([2, 5, 6]);
    const source = new Set([1, 2, 3, 9]);
    const moved = [1, 3, 9].map((key) => source.find(key));
    const kept = source.find(2);
    target.merge(source);
    for (const it of moved) {
      assert.equal(it.source(), target);
      assert.equal(target.find(it.value), it);
      assert.ok(it.next().prev().equals(it));
    }
    assert.equal(kept.source(), source);
    assert.equal(source.find(2), kept);

    target.erase(moved[1]);
    assert.deepEqual(sorted(target), [1, 2, 5, 6, 9]);

    // AND BACK
    source.merge(target);
    assert.deepEqual(sorted(source), [1, 2, 5, 6, 9]);
    assert.deepEqual([...target], [2]);
    assert.equal(source.find(9), moved[2]);
    assert.equal(moved[2].source(), source);
  }
});

void test("leaves each element in one set when a merge throws", () => {
  let armed: boolean = false;
  const touch = (...keys: number[]): void => {
    if (armed && keys.includes(3)) throw new Error("key");
  };
  const tree: TreeSet<number> = new TreeSet([5], (x, y) => {
    touch(x, y);
    return x < y;
  });
  const hash: HashSet<number> = new HashSet([5], (key) => {
    touch(key);
    return key;
  });
  for (const [target, source] of [
    [tree, new TreeSet([1, 2, 3, 4])],
    [hash, new HashSet([1, 2, 3, 4])],
  ] as Array<[Set_, Set_]>) {
    armed = true;
    assert.throws(() => target.merge(source), { message: "key" });
    armed = false;
    assert.deepEqual(sorted(target), [1, 2, 5]);
    assert.deepEqual(sorted(source), [3, 4]);

    target.merge(source);
    assert.deepEqual(sorted(target), [1, 2, 3, 4, 5]);
    assert.ok(source.empty());
  }
});

function sorted(set: Set_): number[] {
  return [...set].sort((x, y) => x - y);
}
