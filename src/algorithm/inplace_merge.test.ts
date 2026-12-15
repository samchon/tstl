import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/inplace_merge";
import { inplace_merge } from "./inplace_merge";

void test("merges two adjacent sorted runs stably in place", () => {
  type Item = [number, string];
  const values: Item[] = [
    [1, "a"],
    [3, "b"],
    [0, "c"],
    [3, "d"],
  ];
  inplace_merge(
    begin(values),
    begin(values).advance(2),
    end(values),
    (x: Item, y: Item) => x[0] < y[0],
  );
  assert.equal(values.map((item: Item) => item[1]).join(""), "cabd");
  const numbers: number[] = [2, 5, 1, 9];
  ranges.inplace_merge(numbers, begin(numbers).advance(2));
  assert.deepEqual(numbers, [1, 2, 5, 9]);
});
