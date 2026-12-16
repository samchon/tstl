import assert from "node:assert/strict";
import { test } from "vitest";

import { HashMultiMap } from "../../container/HashMultiMap";
import { TreeMultiMap } from "../../container/TreeMultiMap";
import { FlatMultiMap } from "../../experimental/container/FlatMultiMap";
import { Pair } from "../../utility/Pair";

void test("merges a map into itself without a change", () => {
  const entries = (): Pair<number, string>[] => [
    new Pair(1, "a"),
    new Pair(1, "b"),
    new Pair(2, "c"),
  ];
  for (const map of [
    new HashMultiMap(entries()),
    new TreeMultiMap(entries()),
    new FlatMultiMap(entries()),
  ]) {
    map.merge(map as never);
    assert.deepEqual(
      [map.size(), map.count(1), map.count(2)],
      [3, 2, 1],
      map.constructor.name,
    );
  }
});
