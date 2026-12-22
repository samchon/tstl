import assert from "node:assert/strict";
import { test } from "vitest";

import { BidirectionalProbe } from "../internal/test/BidirectionalProbe";
import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/partition";
import { partition } from "./partition";

void test("moves the elements meeting the predicate before the rest", () => {
  for (const values of [[1, 2, 3, 4, 5, 6], [2, 4], [1, 3], []]) {
    const even = (x: number): boolean => x % 2 === 0;
    const count: number = values.filter(even).length;
    const sorted: number[] = values.slice().sort((x, y) => x - y);
    const middle = partition(begin(values), end(values), even);
    assert.equal(middle.index(), count);
    assert.ok(values.slice(0, count).every(even));
    assert.ok(!values.slice(count).some(even));
    assert.deepEqual(
      values.slice().sort((x, y) => x - y),
      sorted,
    );
  }
  assert.equal(ranges.partition([5, 1, 6], (x: number) => x > 4).index(), 2);
});

void test("splits random ranges in N applications of the predicate", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (let round: number = 0; round < 500; ++round) {
    const values: number[] = random.integers(random.integer(0, 12), 0, 9);
    const sorted: number[] = values.slice().sort((x, y) => x - y);
    const limit: number = random.integer(0, 10);

    let calls: number = 0;
    const point: number = partition(
      new BidirectionalProbe(values, 0),
      new BidirectionalProbe(values, values.length),
      (x) => (++calls, x < limit),
    ).position;
    assert.equal(calls, values.length);
    assert.ok(
      values.every((value, i) => value < limit === i < point),
      String(values),
    );
    assert.deepEqual(
      values.slice().sort((x, y) => x - y),
      sorted,
    );
  }
});
