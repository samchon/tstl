import assert from "node:assert/strict";
import { test } from "vitest";

import { List } from "../container/List";
import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { distance } from "../iterator/distance";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/partial_sort_copy";
import { partial_sort_copy } from "./partial_sort_copy";

const ascending = (x: number, y: number): number => x - y;

void test("copies the smallest elements sorted into the output", () => {
  const source: number[] = [5, 1, 4, 2, 3];
  const short: number[] = [0, 0];
  assert.equal(
    partial_sort_copy(
      begin(source),
      end(source),
      begin(short),
      end(short),
    ).index(),
    2,
  );
  assert.deepEqual(short, [1, 2]);
  const long: number[] = [0, 0, 0, 0, 0, 0, 0];
  assert.equal(ranges.partial_sort_copy(source, long).index(), 5);
  assert.deepEqual(long, [1, 2, 3, 4, 5, 0, 0]);
  assert.deepEqual(source, [5, 1, 4, 2, 3]);
  ranges.partial_sort_copy(source, short, (x: number, y: number) => x > y);
  assert.deepEqual(short, [5, 4]);
  const none: number[] = [];
  assert.equal(
    partial_sort_copy(
      begin(source),
      end(source),
      begin(none),
      end(none),
    ).index(),
    0,
  );
});

void test("fills any output length from any input", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (let length: number = 0; length <= 12; ++length)
    for (let capacity: number = 0; capacity <= 14; ++capacity) {
      const values: number[] = random.integers(length, 0, 9);
      const written: number = Math.min(length, capacity);
      const source: List<number> = new List(begin(values), end(values));
      const output: List<number> = new List(capacity, -1);
      const last: List.Iterator<number> = partial_sort_copy(
        source.begin(),
        source.end(),
        output.begin(),
        output.end(),
      );
      assert.deepEqual(output.toJSON(), [
        ...values.slice().sort(ascending).slice(0, written),
        ...new Array<number>(capacity - written).fill(-1),
      ]);
      assert.equal(distance(output.begin(), last), written);
    }
});

void test("performs O(N log M) comparisons", () => {
  const length: number = 4096;
  const source: number[] = new SeededRandom(1).integers(length, 0, 1_000_000);
  const output: number[] = new Array<number>(8).fill(0);
  let comparisons: number = 0;
  partial_sort_copy(
    begin(source),
    end(source),
    begin(output),
    end(output),
    (x: number, y: number) => (++comparisons, x < y),
  );
  assert.deepEqual(output, source.slice().sort(ascending).slice(0, 8));
  assert.ok(comparisons <= 2 * length);
});
