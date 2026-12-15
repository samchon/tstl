import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/adjacent_find";
import { adjacent_find } from "./adjacent_find";

void test("returns the first of the first adjacent matching pair", () => {
  const values: number[] = [1, 2, 2, 3, 3];
  assert.equal(adjacent_find(begin(values), end(values)).index(), 1);
  assert.equal(
    adjacent_find(
      begin(values),
      end(values),
      (x: number, y: number) => y === x + 1,
    ).index(),
    0,
  );
  const distinct: number[] = [3, 2, 1];
  assert.ok(
    adjacent_find(begin(distinct), end(distinct)).equals(end(distinct)),
  );
  const empty: number[] = [];
  assert.ok(adjacent_find(begin(empty), end(empty)).equals(end(empty)));
  assert.equal(ranges.adjacent_find(values).index(), 1);
});
