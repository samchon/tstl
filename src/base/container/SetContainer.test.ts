import assert from "node:assert/strict";
import { test } from "vitest";

import { HashMultiSet } from "../../container/HashMultiSet";
import { HashSet } from "../../container/HashSet";
import { TreeMultiSet } from "../../container/TreeMultiSet";
import { TreeSet } from "../../container/TreeSet";
import { FlatMultiSet } from "../../experimental/container/FlatMultiSet";
import { FlatSet } from "../../experimental/container/FlatSet";
import { SetContainer } from "./SetContainer";

type Set_<Key = number> = SetContainer<Key, boolean, any, any, any>;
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
