import assert from "node:assert/strict";
import { test } from "vitest";

import { truthy } from "../internal/test/truthy";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/mismatch";
import { mismatch } from "./mismatch";

void test("returns the first pair of positions that differ", () => {
  const x: number[] = [1, 2, 3];
  const y: number[] = [1, 2, 4];
  const found = mismatch(begin(x), end(x), begin(y));
  assert.deepEqual([found.first.index(), found.second.index()], [2, 2]);
  const loose = mismatch(
    begin(x),
    end(x),
    begin(y),
    (a: number, b: number) => a <= b,
  );
  assert.ok(loose.first.equals(end(x)));

  const same = ranges.mismatch(x, y);
  assert.deepEqual([same.first.index(), same.second.index()], [2, 2]);
  const shorter = ranges.mismatch(x, [1, 2]);
  assert.deepEqual([shorter.first.index(), shorter.second.index()], [2, 2]);
  const longer = ranges.mismatch([1], x);
  assert.deepEqual([longer.first.index(), longer.second.index()], [1, 1]);
  const differs = ranges.mismatch([1, 5], x, (a: number, b: number) => a === b);
  assert.deepEqual([differs.first.index(), differs.second.index()], [1, 1]);
});

void test("stops the ranges form only on a predicate result of false", () => {
  const found = ranges.mismatch(
    [1, 2],
    [1, 3, 4],
    truthy((a: number, b: number) => (a === b ? 1 : 0)),
  );
  assert.deepEqual([found.first.index(), found.second.index()], [2, 2]);
});
