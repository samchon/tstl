import assert from "node:assert/strict";
import { test } from "vitest";

import { ForwardProbe } from "../internal/test/ForwardProbe";
import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/minmax_element";
import { minmax_element } from "./minmax_element";

type Item = [number, string];
const by_key = (x: Item, y: Item): boolean => x[0] < y[0];
const items: Item[] = [
  [1, "a"],
  [3, "b"],
  [3, "c"],
  [1, "d"],
];

void test("returns the first smallest and the last largest element", () => {
  for (const length of [0, 1, 2, 3, 4]) {
    const range: Item[] = items.slice(0, length);
    const found = minmax_element(begin(range), end(range), by_key);
    const expected: [number, number] = [
      [-1, 0, 0, 0, 0][length],
      [-1, 0, 1, 2, 2][length],
    ];
    if (length === 0)
      assert.ok(
        found.first.equals(end(range)) && found.second.equals(end(range)),
      );
    else
      assert.deepEqual([found.first.index(), found.second.index()], expected);
  }
  const numbers = ranges.minmax_element([2, 1, 3, 1, 3]);
  assert.deepEqual([numbers.first.index(), numbers.second.index()], [1, 4]);
  const rising = ranges.minmax_element([2, 1, 3, 4, 0]);
  assert.deepEqual([rising.first.index(), rising.second.index()], [4, 3]);
});

void test("matches a scan of random ranges within 3(N - 1) / 2 comparisons", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (let round: number = 0; round < 500; ++round) {
    const values: number[] = random.integers(random.integer(1, 12), 0, 4);
    let comparisons: number = 0;
    const found = minmax_element(
      new ForwardProbe(values, 0),
      new ForwardProbe(values, values.length),
      (x, y) => (++comparisons, x < y),
    );
    assert.deepEqual(
      [found.first.position, found.second.position],
      [
        values.indexOf(Math.min(...values)),
        values.lastIndexOf(Math.max(...values)),
      ],
      String(values),
    );
    assert.ok(comparisons <= Math.floor((3 * (values.length - 1)) / 2));
  }
});
