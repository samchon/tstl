import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/push_heap";
import { push_heap } from "./push_heap";

void test("sifts the last element up into a heap", () => {
  const values: number[] = [9, 5, 4, 1, 2, 3, 8];
  push_heap(begin(values), end(values));
  assert.deepEqual(values, [9, 5, 8, 1, 2, 3, 4]);
  const min_heap: number[] = [1, 3, 0];
  ranges.push_heap(min_heap, (x: number, y: number) => x > y);
  assert.deepEqual(min_heap, [0, 3, 1]);
});

void test("changes nothing when the comparator throws", () => {
  // THE LAST ELEMENT PASSES TWO PARENTS TO REACH THE ROOT
  const source: number[] = [6, 5, 4, 1, 2, 3, 8];
  for (let limit: number = 0; limit < 2; ++limit) {
    const values: number[] = source.slice();
    let calls: number = 0;
    assert.throws(
      () =>
        push_heap(begin(values), end(values), (x: number, y: number) => {
          if (calls++ === limit) throw new Error("comparison");
          return x < y;
        }),
      /comparison/,
    );
    assert.deepEqual(values, source);
  }
});
