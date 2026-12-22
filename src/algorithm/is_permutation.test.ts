import assert from "node:assert/strict";
import { test } from "vitest";

import { ForwardProbe } from "../internal/test/ForwardProbe";
import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/is_permutation";
import { is_permutation } from "./is_permutation";

void test("matches equal multisets regardless of order", () => {
  const x: number[] = [1, 2, 2, 3];
  const y: number[] = [2, 3, 1, 2];
  assert.equal(is_permutation(begin(x), end(x), begin(y)), true);
  const z: number[] = [2, 3, 1, 1];
  assert.equal(is_permutation(begin(x), end(x), begin(z)), false);
  const w: number[] = [1, 2, 3, 4];
  assert.equal(is_permutation(begin(x), end(x), begin(w)), false);
  const extended: number[] = [1, 2, 2, 3, 9];
  assert.equal(is_permutation(begin(x), end(x), begin(extended)), true);
  assert.equal(ranges.is_permutation(x, [3, 2, 2, 1]), true);
  assert.equal(ranges.is_permutation(x, [1, 2, 3]), false);
  assert.equal(
    ranges.is_permutation(
      [1, 5],
      [2, 4],
      (a: number, b: number) => a % 3 === b % 3,
    ),
    true,
  );
  assert.equal(
    ranges.is_permutation(
      [1, 5],
      [1, 4],
      (a: number, b: number) => a % 3 === b % 3,
    ),
    false,
  );
});

void test("matches a comparison of the sorted ranges", () => {
  const random: SeededRandom = new SeededRandom(1);
  const sort = (items: number[]): string =>
    items
      .slice()
      .sort((x, y) => x - y)
      .join();
  let matches: number = 0;
  for (let round: number = 0; round < 1_000; ++round) {
    const length: number = random.integer(0, 6);
    const x: number[] = random.integers(length, 0, 2);
    const y: number[] = random.integers(length, 0, 2);
    const expected: boolean = sort(x) === sort(y);
    if (expected) ++matches;
    assert.equal(
      is_permutation(
        new ForwardProbe(x, 0),
        new ForwardProbe(x, length),
        new ForwardProbe(y, 0),
      ),
      expected,
      [x, y].join(" | "),
    );

    let comparisons: number = 0;
    is_permutation(
      new ForwardProbe(x, 0),
      new ForwardProbe(x, length),
      new ForwardProbe(x, 0),
      (a, b) => (++comparisons, a === b),
    );
    assert.equal(comparisons, length);
  }
  assert.ok(matches > 100 && matches < 900);
});
