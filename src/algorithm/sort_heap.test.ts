import assert from "node:assert/strict";
import { test } from "vitest";

import { Deque } from "../container/Deque";
import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/sort_heap";
import { make_heap } from "./make_heap";
import { sort_heap } from "./sort_heap";

void test("turns a heap into a sorted range", () => {
  const values: number[] = [9, 5, 8, 1, 2, 3, 4];
  sort_heap(begin(values), end(values));
  assert.deepEqual(values, [1, 2, 3, 4, 5, 8, 9]);
  const min_heap: number[] = [0, 3, 1];
  ranges.sort_heap(min_heap, (x: number, y: number) => x > y);
  assert.deepEqual(min_heap, [3, 1, 0]);
});

void test("sorts a heap of any length within 2N log2(N) comparisons", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (let length: number = 1; length <= 130; ++length)
    for (const keys of [2, 1_000]) {
      const values: number[] = random.integers(length, 0, keys);
      const deque: Deque<number> = new Deque(values);
      make_heap(deque.begin(), deque.end());

      let comparisons: number = 0;
      sort_heap(deque.begin(), deque.end(), (x, y) => (++comparisons, x < y));
      assert.deepEqual(
        [...deque],
        values.slice().sort((x, y) => x - y),
      );
      assert.ok(
        comparisons <= 2 * length * Math.log2(length),
        `${length}: ${comparisons}`,
      );
    }
});
