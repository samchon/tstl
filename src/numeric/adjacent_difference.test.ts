import assert from "node:assert/strict";
import { test } from "vitest";

import { back_inserter } from "../iterator/back_inserter";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/numeric/adjacent_difference";
import { adjacent_difference } from "./adjacent_difference";
import { divides } from "./divides";

void test("writes the first value, then each difference from the one before", () => {
  const values: number[] = [3, 7, 15, 31];
  assert.equal(
    adjacent_difference(begin(values), end(values), begin(values)).index(),
    4,
  );
  assert.deepEqual(values, [3, 4, 8, 16]);

  const quotients: number[] = [];
  ranges.adjacent_difference([1, 2, 8], back_inserter(quotients), divides);
  assert.deepEqual(quotients, [1, 2, 4]);
});

void test("writes nothing for an empty range", () => {
  const input: number[] = [];
  const output: number[] = [0];
  assert.equal(ranges.adjacent_difference(input, begin(output)).index(), 0);
  assert.deepEqual(output, [0]);
});
