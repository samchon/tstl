import assert from "node:assert/strict";
import { test } from "vitest";

import { HashMultiSet } from "../../container/HashMultiSet";
import { TreeMultiSet } from "../../container/TreeMultiSet";
import { FlatMultiSet } from "../../experimental/container/FlatMultiSet";

void test("merges a set into itself without a change", () => {
  for (const set of [
    new HashMultiSet([1, 1, 2]),
    new TreeMultiSet([1, 1, 2]),
    new FlatMultiSet([1, 1, 2]),
  ]) {
    set.merge(set as never);
    assert.deepEqual(
      [set.size(), set.count(1), set.count(2)],
      [3, 2, 1],
      set.constructor.name,
    );
  }
});

void test("takes over the nodes of a merged tree or hash set", () => {
  for (const [target, source, expected] of [
    [new HashMultiSet([5, 1]), new HashMultiSet([1, 7, 1]), [5, 1, 1, 7, 1]],
    [new TreeMultiSet([5, 1]), new TreeMultiSet([1, 7, 1]), [1, 1, 1, 5, 7]],
  ] as const) {
    const first = source.find(1);
    const last = source.find(7);
    target.merge(source as never);
    assert.deepEqual([...target], expected);
    assert.ok(source.empty());
    assert.equal(target.count(1), 3);

    // THE EARLIER EQUIVALENT ELEMENT STAYS FIRST
    assert.notEqual(target.find(1), first);
    assert.equal(first.source(), target);
    assert.equal(target.find(7), last);
  }
});
