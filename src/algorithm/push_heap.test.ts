import assert from "node:assert/strict";
import { test } from "vitest";

import { SeededRandom } from "../internal/test/SeededRandom";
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

void test("grows a heap within log2(N) comparisons per element", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (const keys of [2, 1_000]) {
    const values: number[] = [];
    for (let length: number = 1; length <= 130; ++length) {
      values.push(random.integer(0, keys));
      const sorted: number[] = values.slice().sort((x, y) => x - y);

      let comparisons: number = 0;
      push_heap(begin(values), end(values), (x, y) => (++comparisons, x < y));
      assert.ok(
        values.every((value, i) => i === 0 || values[(i - 1) >> 1] >= value),
        String(values),
      );
      assert.deepEqual(
        values.slice().sort((x, y) => x - y),
        sorted,
      );
      assert.ok(comparisons <= Math.log2(length), `${length}: ${comparisons}`);
    }
  }
});
