import assert from "node:assert/strict";
import { test } from "vitest";

import { List } from "../container/List";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/numeric/iota";
import { iota } from "./iota";

void test("fills the range with consecutive numbers", () => {
  const values: number[] = [0, 0, 0];
  iota(begin(values).next(), end(values), 5);
  assert.deepEqual(values, [0, 5, 6]);

  const list: List<number> = new List(3, 0);
  ranges.iota(list, -1);
  assert.deepEqual([...list], [-1, 0, 1]);
});
