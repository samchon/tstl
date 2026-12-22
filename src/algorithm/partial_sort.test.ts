import assert from "node:assert/strict";
import { test } from "vitest";

import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/partial_sort";
import { partial_sort } from "./partial_sort";

const ascending = (x: number, y: number): number => x - y;

void test("sorts the smallest elements into the front", () => {
  const values: number[] = [5, 1, 4, 2, 3, 1];
  partial_sort(begin(values), begin(values).advance(3), end(values));
  assert.deepEqual(values.slice(0, 3), [1, 1, 2]);
  assert.deepEqual(values.slice(3).sort(ascending), [3, 4, 5]);
  ranges.partial_sort(
    values,
    begin(values).advance(2),
    (x: number, y: number) => x > y,
  );
  assert.deepEqual(values.slice(0, 2), [5, 4]);
});

void test("splits any input at any middle", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (let length: number = 0; length <= 20; ++length)
    for (let middle: number = 0; middle <= length; ++middle) {
      const values: number[] = random.integers(length, 0, 9);
      const sorted: number[] = values.slice().sort(ascending);
      partial_sort(begin(values), begin(values).advance(middle), end(values));
      assert.deepEqual(values.slice(0, middle), sorted.slice(0, middle));
      assert.deepEqual(values.slice().sort(ascending), sorted);
    }
});

void test("performs O(N log M) comparisons", () => {
  const count = (values: number[]): number => {
    const expected: number[] = values.slice().sort(ascending).slice(0, 16);
    let comparisons: number = 0;
    partial_sort(
      begin(values),
      begin(values).advance(16),
      end(values),
      (x: number, y: number) => (++comparisons, x < y),
    );
    assert.deepEqual(values.slice(0, 16), expected);
    return comparisons;
  };
  const length: number = 4096;

  // FEW OF THE LATER ELEMENTS OF A SHUFFLED RANGE ENTER THE HEAP
  const shuffled: number[] = new SeededRandom(1).integers(length, 0, 1_000_000);
  assert.ok(count(shuffled) <= 2 * length);

  // EVERY ELEMENT OF A DESCENDING RANGE ENTERS IT, FOR 2 * log2(16) MORE
  const descending: number[] = shuffled.map((_, i) => length - i);
  assert.ok(count(descending) <= 10 * length);
});

void test("loses no element when the comparator throws", () => {
  const source: number[] = new SeededRandom(1).integers(24, 0, 1_000);
  const sorted: number[] = source.slice().sort(ascending);
  for (let limit: number = 0; ; ++limit) {
    const values: number[] = source.slice();
    let calls: number = 0;
    let thrown: boolean = false;
    try {
      partial_sort(
        begin(values),
        begin(values).advance(8),
        end(values),
        (x: number, y: number) => {
          if (calls++ === limit) throw new Error("comparison");
          return x < y;
        },
      );
    } catch {
      thrown = true;
    }
    assert.deepEqual(values.slice().sort(ascending), sorted);
    if (!thrown) break;
  }
});
