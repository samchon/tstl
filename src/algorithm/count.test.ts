import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/count";
import { Pair } from "../utility/Pair";
import { count } from "./count";

void test("counts elements equal to the value, through equals() for objects", () => {
  const values: number[] = [1, 2, 1, 3, 1];
  assert.equal(count(begin(values), end(values), 1), 3);
  assert.equal(count(begin(values), end(values), 9), 0);
  const pairs: Pair<number, string>[] = [
    new Pair(1, "a"),
    new Pair(1, "a"),
    new Pair(1, "b"),
  ];
  assert.equal(ranges.count(pairs, new Pair(1, "a")), 2);
});
