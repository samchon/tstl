import assert from "node:assert/strict";
import { test } from "vitest";

import { ForwardProbe } from "../internal/test/ForwardProbe";
import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/equal_range";
import { equal_range } from "./equal_range";

void test("returns the run of elements equivalent to the value", () => {
  const values: number[] = [1, 2, 2, 2, 5];
  const run = equal_range(begin(values), end(values), 2);
  assert.deepEqual([run.first.index(), run.second.index()], [1, 4]);
  const missing = ranges.equal_range(values, 3);
  assert.deepEqual([missing.first.index(), missing.second.index()], [4, 4]);
  const descending = ranges.equal_range(
    [5, 3, 3, 1],
    3,
    (x: number, y: number) => x > y,
  );
  assert.deepEqual(
    [descending.first.index(), descending.second.index()],
    [1, 3],
  );
});

void test("matches a linear scan of every length and key", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (let length: number = 0; length <= 40; ++length) {
    const values: number[] = random
      .integers(length, 0, 9)
      .sort((x, y) => x - y);
    for (let key: number = -1; key <= 10; ++key) {
      let comparisons: number = 0;
      const run = equal_range(
        new ForwardProbe(values, 0),
        new ForwardProbe(values, length),
        key,
        (x, y) => (++comparisons, x < y),
      );
      assert.deepEqual(
        [run.first.position, run.second.position],
        [
          values.filter((value) => value < key).length,
          values.filter((value) => value <= key).length,
        ],
      );
      assert.ok(comparisons <= 2 * Math.ceil(Math.log2(length + 1)));
    }
  }
});
