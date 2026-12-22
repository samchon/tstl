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

void test("appends the equal keys of a merged map in order, by their nodes", () => {
  for (const [target, source] of [
    [new HashMultiMap([new Pair(1, "a")]), new HashMultiMap<number, string>()],
    [new TreeMultiMap([new Pair(1, "a")]), new TreeMultiMap<number, string>()],
  ] as const) {
    const moved = source.emplace(1, "b");
    source.emplace(1, "c");
    target.merge(source as never);
    moved.second = "z";
    assert.deepEqual(
      [...target].map((entry) => entry.second),
      ["a", "z", "c"],
    );
    assert.equal(moved.source(), target);
    assert.ok(source.empty());
  }
});
