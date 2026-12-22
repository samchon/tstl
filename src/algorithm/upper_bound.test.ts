import assert from "node:assert/strict";
import { test } from "vitest";

import { ForwardProbe } from "../internal/test/ForwardProbe";
import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/upper_bound";
import { upper_bound } from "./upper_bound";

void test("returns the first element greater than the value in log time", () => {
  const values: number[] = [1, 2, 2, 2, 5];
  assert.equal(upper_bound(begin(values), end(values), 2).index(), 4);
  assert.equal(upper_bound(begin(values), end(values), 0).index(), 0);
  assert.equal(upper_bound(begin(values), end(values), 5).index(), 5);
  assert.equal(
    ranges
      .upper_bound([5, 3, 3, 1], 3, (x: number, y: number) => x > y)
      .index(),
    3,
  );

  const sorted: number[] = [];
  for (let i: number = 0; i < 1024; ++i) sorted.push(i);
  let comparisons: number = 0;
  upper_bound(
    begin(sorted),
    end(sorted),
    300,
    (x: number, y: number) => (++comparisons, x < y),
  );
  assert.ok(comparisons <= 11, String(comparisons));
});

void test("matches a linear scan of every length and key", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (let length: number = 0; length <= 40; ++length) {
    const values: number[] = random
      .integers(length, 0, 9)
      .sort((x, y) => x - y);
    for (let key: number = -1; key <= 10; ++key) {
      const expected: number = values.filter((value) => value <= key).length;
      let comparisons: number = 0;
      assert.equal(
        upper_bound(
          new ForwardProbe(values, 0),
          new ForwardProbe(values, length),
          key,
          (x, y) => (++comparisons, x < y),
        ).position,
        expected,
      );
      assert.ok(comparisons <= Math.ceil(Math.log2(length + 1)));
      assert.equal(
        upper_bound(begin(values), end(values), key).index(),
        expected,
      );
    }
  }
});
