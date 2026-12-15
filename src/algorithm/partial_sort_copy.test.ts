import assert from "node:assert/strict";
import { test } from "vitest";

import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/partial_sort_copy";
import { partial_sort_copy } from "./partial_sort_copy";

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

void test("stays within N log M comparisons", () => {
  const source: number[] = new SeededRandom(1).integers(1024, 0, 1_000_000);
  const output: number[] = new Array<number>(8).fill(0);
  let comparisons: number = 0;
  partial_sort_copy(
    begin(source),
    end(source),
    begin(output),
    end(output),
    (x: number, y: number) => (++comparisons, x < y),
  );
  assert.deepEqual(
    output,
    source
      .slice()
      .sort((x, y) => x - y)
      .slice(0, 8),
  );
  assert.ok(comparisons <= 2 * 1024 * (Math.log2(8) + 1), String(comparisons));
});
