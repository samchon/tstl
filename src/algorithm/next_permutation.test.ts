import assert from "node:assert/strict";
import { test } from "vitest";

import { BidirectionalProbe } from "../internal/test/BidirectionalProbe";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/next_permutation";
import { next_permutation } from "./next_permutation";

void test("steps through permutations in lexicographic order", () => {
  const values: number[] = [1, 2, 3];
  const seen: string[] = [values.join("")];
  while (next_permutation(begin(values), end(values)))
    seen.push(values.join(""));
  assert.deepEqual(seen, ["123", "132", "213", "231", "312", "321"]);
  assert.deepEqual(values, [1, 2, 3]);

  const repeated: number[] = [1, 1, 2];
  let count: number = 1;
  while (ranges.next_permutation(repeated)) ++count;
  assert.equal(count, 3);
  assert.equal(ranges.next_permutation([]), false);
  assert.equal(ranges.next_permutation([7]), false);
  const descending: number[] = [1, 2];
  assert.equal(
    ranges.next_permutation(descending, (x: number, y: number) => x > y),
    false,
  );
  assert.deepEqual(descending, [2, 1]);
});

void test("visits each arrangement of repeated elements once, in order", () => {
  const values: number[] = [0, 0, 1, 2, 2];
  const seen: string[] = [];
  do seen.push(values.join(""));
  while (
    next_permutation(
      new BidirectionalProbe(values, 0),
      new BidirectionalProbe(values, values.length),
    )
  );
  // 5! / (2! 1! 2!)
  assert.equal(seen.length, 30);
  assert.ok(seen.every((value, i) => i === 0 || seen[i - 1] < value));
  assert.deepEqual(values, [0, 0, 1, 2, 2]);
});
