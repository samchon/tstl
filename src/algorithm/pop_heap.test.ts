import assert from "node:assert/strict";
import { test } from "vitest";

import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/pop_heap";
import { make_heap } from "./make_heap";
import { pop_heap } from "./pop_heap";

void test("moves the top to the back and restores the heap before it", () => {
  const values: number[] = [9, 5, 8, 1, 2, 3, 4];
  pop_heap(begin(values), end(values));
  assert.equal(values[6], 9);
  assert.equal(values[0], 8);
  for (let i: number = 1; i < 6; ++i)
    assert.ok(values[(i - 1) >> 1] >= values[i]);
  const min_heap: number[] = [0, 3, 1];
  ranges.pop_heap(min_heap, (x: number, y: number) => x > y);
  assert.deepEqual(min_heap, [1, 3, 0]);
});

void test("changes nothing when the comparator throws", () => {
  const source: number[] = [9, 5, 8, 1, 2, 3, 4];
  for (let limit: number = 0; limit < 3; ++limit) {
    const values: number[] = source.slice();
    let calls: number = 0;
    assert.throws(
      () =>
        pop_heap(begin(values), end(values), (x: number, y: number) => {
          if (calls++ === limit) throw new Error("comparison");
          return x < y;
        }),
      /comparison/,
    );
    assert.deepEqual(values, source);
  }
});

void test("shrinks a heap within 2 log2(N) comparisons per element", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (const keys of [2, 1_000]) {
    const values: number[] = random.integers(130, 0, keys);
    const sorted: number[] = values.slice().sort((x, y) => x - y);
    make_heap(begin(values), end(values));

    for (let length: number = values.length; length > 0; --length) {
      let comparisons: number = 0;
      pop_heap(
        begin(values),
        begin(values).advance(length),
        (x, y) => (++comparisons, x < y),
      );
      assert.deepEqual(values.slice(length - 1), sorted.slice(length - 1));
      assert.ok(
        values.every(
          (value, i) =>
            i === 0 || i >= length - 1 || values[(i - 1) >> 1] >= value,
        ),
        String(values),
      );
      assert.ok(
        comparisons <= 2 * Math.log2(length),
        `${length}: ${comparisons}`,
      );
    }
  }
});
