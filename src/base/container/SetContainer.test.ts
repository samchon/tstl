import assert from "node:assert/strict";
import { test } from "vitest";

import { HashMultiSet } from "../../container/HashMultiSet";
import { HashSet } from "../../container/HashSet";
import { TreeMultiSet } from "../../container/TreeMultiSet";
import { TreeSet } from "../../container/TreeSet";
import { FlatMultiSet } from "../../experimental/container/FlatMultiSet";
import { FlatSet } from "../../experimental/container/FlatSet";
import { SetContainer } from "./SetContainer";

/** A set of any kind, whose self-referential parameters close over it. */
interface Set_<
  Key = number,
> extends SetContainer<Key, boolean, Set_<Key>, Iterator<Key>, Reverse<Key>> {}
interface Iterator<Key>
  extends SetContainer.Iterator<
    Key,
    boolean,
    Set_<Key>,
    Iterator<Key>,
    Reverse<Key>
  > {}
interface Reverse<Key>
  extends SetContainer.ReverseIterator<
    Key,
    boolean,
    Set_<Key>,
    Iterator<Key>,
    Reverse<Key>
  > {}
const SETS: Array<new <Key>(items: Key[]) => Set_<Key>> = [
  HashSet,
  TreeSet,
  FlatSet,
  HashMultiSet,
  TreeMultiSet,
  FlatMultiSet,
];

void test("erases nothing at end(), in every set kind", () => {
  for (const Container of SETS) {
    const set: Set_ = new Container([1, 2, 3]);

    assert.ok(set.erase(set.end()).equals(set.end()));
    assert.deepEqual(
      [...set].sort((x, y) => x - y),
      [1, 2, 3],
    );
    for (const key of [1, 2, 3]) assert.equal(set.count(key), 1);
  }
});

void test("inserts a null or undefined key at a hint", () => {
  for (const Container of SETS)
    for (const key of [null, undefined]) {
      const set: Set_<null | undefined> = new Container([]);

      assert.ok(set.insert(set.end(), key).equals(set.begin()));
      assert.equal(set.size(), 1, Container.name);
      assert.equal(set.begin().value, key);
    }
});
