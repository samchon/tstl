import assert from "node:assert/strict";
import { test } from "vitest";

import { BidirectionalProbe } from "../internal/test/BidirectionalProbe";
import { SeededRandom } from "../internal/test/SeededRandom";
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

void test("merges random runs stably within N - 1 comparisons", () => {
  type Item = [key: number, id: number];
  const random: SeededRandom = new SeededRandom(1);
  for (let round: number = 0; round < 300; ++round) {
    let id: number = 0;
    const create = (): Item[] =>
      random
        .integers(random.integer(0, 12), 0, 5)
        .sort((x, y) => x - y)
        .map((key) => [key, id++]);
    const left: Item[] = create();
    const values: Item[] = [...left, ...create()];
    const expected: Item[] = values
      .slice()
      .sort((x, y) => x[0] - y[0] || x[1] - y[1]);

    let comparisons: number = 0;
    inplace_merge(
      new BidirectionalProbe(values, 0),
      new BidirectionalProbe(values, left.length),
      new BidirectionalProbe(values, values.length),
      (x, y) => (++comparisons, x[0] < y[0]),
    );
    assert.deepEqual(values, expected);
    assert.ok(comparisons <= Math.max(0, values.length - 1));
  }
});
