import assert from "node:assert/strict";
import { test } from "vitest";

import { HashMultiSet } from "../../container/HashMultiSet";
import { HashSet } from "../../container/HashSet";
import { TreeMultiSet } from "../../container/TreeMultiSet";
import { TreeSet } from "../../container/TreeSet";
import { FlatMultiSet } from "../../experimental/container/FlatMultiSet";
import { FlatSet } from "../../experimental/container/FlatSet";
import { SetContainer } from "./SetContainer";

type Set_ = SetContainer<number, boolean, any, any, any>;
const SETS: Array<new (items: number[]) => Set_> = [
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
