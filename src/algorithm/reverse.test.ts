import assert from "node:assert/strict";
import { test } from "vitest";

import { BidirectionalProbe } from "../internal/test/BidirectionalProbe";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/reverse";
import { reverse } from "./reverse";

void test("reverses ranges of even and odd length in place", () => {
  const values: number[] = [1, 2, 3, 4];
  reverse(begin(values), end(values));
  assert.deepEqual(values, [4, 3, 2, 1]);
  const odd: number[] = [1, 2, 3];
  ranges.reverse(odd);
  assert.deepEqual(odd, [3, 2, 1]);
});

void test("reverses every length by bidirectional iterators", () => {
  for (let length: number = 0; length <= 9; ++length) {
    const values: number[] = Array.from({ length }, (_, i) => i);
    const expected: number[] = values.slice().reverse();
    reverse(
      new BidirectionalProbe(values, 0),
      new BidirectionalProbe(values, length),
    );
    assert.deepEqual(values, expected);
  }
});
