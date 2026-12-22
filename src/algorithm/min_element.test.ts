import assert from "node:assert/strict";
import { test } from "vitest";

import { ForwardProbe } from "../internal/test/ForwardProbe";
import { SeededRandom } from "../internal/test/SeededRandom";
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

void test("matches a scan of random ranges in N - 1 comparisons", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (let round: number = 0; round < 500; ++round) {
    const values: number[] = random.integers(random.integer(1, 12), 0, 4);
    let comparisons: number = 0;
    assert.equal(
      min_element(
        new ForwardProbe(values, 0),
        new ForwardProbe(values, values.length),
        (x, y) => (++comparisons, x < y),
      ).position,
      values.indexOf(Math.min(...values)),
      String(values),
    );
    assert.equal(comparisons, values.length - 1);
  }
});
