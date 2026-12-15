import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/shuffle";
import { shuffle } from "./shuffle";

void test("keeps the elements of the range", () => {
  const values: number[] = [1, 2, 3, 4, 5, 6, 7, 8];
  shuffle(begin(values).next(), end(values));
  assert.equal(values[0], 1);
  assert.deepEqual(
    values.slice().sort((x, y) => x - y),
    [1, 2, 3, 4, 5, 6, 7, 8],
  );
  ranges.shuffle([]);
});

void test("draws every permutation with equal probability", () => {
  // 120,000 shuffles of three elements: each of the six permutations is
  // expected 20,000 times, and the bound is over ten standard deviations.
  const counts: Map<string, number> = new Map();
  for (let i: number = 0; i < 120_000; ++i) {
    const values: number[] = [1, 2, 3];
    ranges.shuffle(values);
    const key: string = values.join("");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  assert.equal(counts.size, 6);
  for (const [key, count] of counts)
    assert.ok(Math.abs(count - 20_000) < 1_300, key + ": " + count);
});
