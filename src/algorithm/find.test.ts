import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/find";
import { Pair } from "../utility/Pair";
import { find } from "./find";

void test("returns the first equal element, comparing objects by equals()", () => {
  const values: number[] = [4, 5, 4];
  assert.equal(find(begin(values), end(values), 4).index(), 0);
  assert.ok(find(begin(values), end(values), 9).equals(end(values)));
  const pairs: Pair<number, number>[] = [new Pair(1, 1), new Pair(2, 2)];
  assert.equal(ranges.find(pairs, new Pair(2, 2)).index(), 1);
});
