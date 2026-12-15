import assert from "node:assert/strict";
import { test } from "vitest";

import { copy } from "../algorithm/copy";
import { set_union } from "../algorithm/set_union";
import { TreeSet } from "../container/TreeSet";
import { Vector } from "../container/Vector";
import { begin } from "./begin";
import { end } from "./end";
import { inserter } from "./inserter";

void test("inserts in order before the given position", () => {
  const source: number[] = [2, 3];
  const vector: Vector<number> = new Vector([1, 4]);
  copy(begin(source), end(source), inserter(vector, vector.begin().next()));
  assert.deepEqual([...vector], [1, 2, 3, 4]);
});

void test("feeds an associative container from a set algorithm", () => {
  const set: TreeSet<number> = new TreeSet([1, 3]);
  const other: number[] = [2, 3];
  set_union(
    set.begin(),
    set.end(),
    begin(other),
    end(other),
    inserter(set, set.end()),
  );
  assert.deepEqual([...set], [1, 2, 3]);
});
