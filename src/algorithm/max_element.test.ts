import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/max_element";
import { max_element } from "./max_element";

type Item = [number, string];
const by_key = (x: Item, y: Item): boolean => x[0] < y[0];
const items: Item[] = [
  [1, "a"],
  [3, "b"],
  [3, "c"],
  [1, "d"],
];

void test("returns the first largest element", () => {
  assert.equal(max_element(begin(items), end(items), by_key).index(), 1);
  const empty: number[] = [];
  assert.ok(max_element(begin(empty), end(empty)).equals(end(empty)));
  assert.equal(ranges.max_element([3, 1, 3]).index(), 0);
});
