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
