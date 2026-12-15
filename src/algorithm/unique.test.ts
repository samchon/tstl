import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/unique";
import { unique } from "./unique";

void test("keeps the first of each run of equal elements", () => {
  const values: number[] = [1, 1, 2, 2, 2, 1, 3];
  assert.equal(unique(begin(values), end(values)).index(), 4);
  assert.deepEqual(values.slice(0, 4), [1, 2, 1, 3]);
  const empty: number[] = [];
  assert.ok(unique(begin(empty), end(empty)).equals(end(empty)));
  const close: number[] = [1, 2, 4, 5];
  assert.equal(
    ranges.unique(close, (x: number, y: number) => y - x === 1).index(),
    2,
  );
  assert.deepEqual(close.slice(0, 2), [1, 4]);
});
