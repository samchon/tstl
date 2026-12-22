import assert from "node:assert/strict";
import { test } from "vitest";

import { BidirectionalProbe } from "../internal/test/BidirectionalProbe";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/prev_permutation";
import { prev_permutation } from "./prev_permutation";

void test("steps through permutations in reverse lexicographic order", () => {
  const values: number[] = [3, 2, 1];
  const seen: string[] = [values.join("")];
  while (prev_permutation(begin(values), end(values)))
    seen.push(values.join(""));
  assert.deepEqual(seen, ["321", "312", "231", "213", "132", "123"]);
  assert.deepEqual(values, [3, 2, 1]);
  assert.equal(ranges.prev_permutation([]), false);
  assert.equal(ranges.prev_permutation([7]), false);
  const ascending: number[] = [2, 1];
  assert.equal(
    ranges.prev_permutation(ascending, (x: number, y: number) => x > y),
    false,
  );
  assert.deepEqual(ascending, [1, 2]);
});

void test("visits each arrangement of repeated elements once, in reverse", () => {
  const values: number[] = [2, 2, 1, 0, 0];
  const seen: string[] = [];
  do seen.push(values.join(""));
  while (
    prev_permutation(
      new BidirectionalProbe(values, 0),
      new BidirectionalProbe(values, values.length),
    )
  );
  // 5! / (2! 1! 2!)
  assert.equal(seen.length, 30);
  assert.ok(seen.every((value, i) => i === 0 || seen[i - 1] > value));
  assert.deepEqual(values, [2, 2, 1, 0, 0]);
});
