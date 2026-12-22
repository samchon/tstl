import assert from "node:assert/strict";
import { test } from "vitest";

import { BidirectionalProbe } from "../internal/test/BidirectionalProbe";
import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/stable_partition";
import { stable_partition } from "./stable_partition";

void test("partitions while keeping each side in its original order", () => {
  const values: number[] = [1, 2, 3, 4, 5, 6];
  const middle = stable_partition(
    begin(values),
    end(values),
    (x: number) => x % 2 === 0,
  );
  assert.equal(middle.index(), 3);
  assert.deepEqual(values, [2, 4, 6, 1, 3, 5]);
  const all: number[] = [2, 4];
  assert.equal(ranges.stable_partition(all, (x: number) => x > 0).index(), 2);
});

void test("matches two filters of random ranges in N applications", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (let round: number = 0; round < 500; ++round) {
    const values: number[] = random.integers(random.integer(0, 12), 0, 9);
    const limit: number = random.integer(0, 10);
    const kept: number[] = values.filter((value) => value < limit);
    const rejected: number[] = values.filter((value) => value >= limit);

    let calls: number = 0;
    assert.equal(
      stable_partition(
        new BidirectionalProbe(values, 0),
        new BidirectionalProbe(values, values.length),
        (x) => (++calls, x < limit),
      ).position,
      kept.length,
    );
    assert.deepEqual(values, [...kept, ...rejected]);
    assert.equal(calls, values.length);
  }
});
