import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/min_element";
import { min_element } from "./min_element";

type Item = [number, string];
const by_key = (x: Item, y: Item): boolean => x[0] < y[0];
const items: Item[] = [
  [1, "a"],
  [3, "b"],
  [3, "c"],
  [1, "d"],
];

void test("returns the first smallest element", () => {
  assert.equal(min_element(begin(items), end(items), by_key).index(), 0);
  const empty: number[] = [];
  assert.ok(min_element(begin(empty), end(empty)).equals(end(empty)));
  assert.equal(ranges.min_element([3, 1, 1]).index(), 1);
});
