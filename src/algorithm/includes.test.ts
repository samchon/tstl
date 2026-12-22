import assert from "node:assert/strict";
import { test } from "vitest";

import { ForwardProbe } from "../internal/test/ForwardProbe";
import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/includes";
import { includes } from "./includes";

void test("checks inclusion with multiplicity", () => {
  const values: number[] = [1, 1, 2, 4];
  const twice: number[] = [1, 1];
  assert.equal(
    includes(begin(values), end(values), begin(twice), end(twice)),
    true,
  );
  assert.equal(ranges.includes([1, 2], [1, 1]), false);
  assert.equal(ranges.includes([1], [1, 2]), false);
  assert.equal(ranges.includes(values, [3]), false);
  assert.equal(ranges.includes(values, [5]), false);
  assert.equal(ranges.includes(values, []), true);
  assert.equal(
    ranges.includes([4, 2, 1], [4, 1], (x: number, y: number) => x > y),
    true,
  );
});

void test("matches a count of each key within 2N - 1 comparisons", () => {
  const random: SeededRandom = new SeededRandom(1);
  const count = (items: number[], key: number): number =>
    items.filter((item) => item === key).length;

  for (let round: number = 0; round < 1_000; ++round) {
    const create = (limit: number): number[] =>
      random.integers(random.integer(0, limit), 0, 4).sort((x, y) => x - y);
    const x: number[] = create(20);
    const y: number[] = create(5);

    let comparisons: number = 0;
    assert.equal(
      includes(
        new ForwardProbe(x, 0),
        new ForwardProbe(x, x.length),
        new ForwardProbe(y, 0),
        new ForwardProbe(y, y.length),
        (a, b) => (++comparisons, a < b),
      ),
      y.every((key) => count(y, key) <= count(x, key)),
      [x, y].join(" | "),
    );
    assert.ok(comparisons <= Math.max(0, 2 * (x.length + y.length) - 1));
  }
});
