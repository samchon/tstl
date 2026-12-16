import assert from "node:assert/strict";
import { test } from "vitest";

import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/partial_sort_copy";
import { partial_sort_copy } from "./partial_sort_copy";
import { sort } from "./sort";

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

void test("writes the front of the input sorted by sort", () => {
  type Item = [number, string];
  const by_key = (x: Item, y: Item): boolean => x[0] < y[0];
  const source: Item[] = [
    [3, "a"],
    [3, "b"],
    [3, "c"],
    [1, "d"],
    [1, "e"],
    [2, "f"],
    [2, "g"],
    [2, "h"],
  ];
  const output: Item[] = new Array<Item>(5).fill([0, ""]);
  ranges.partial_sort_copy(source, output, by_key);
  assert.deepEqual(
    output.map((item) => item[1]),
    ["e", "d", "h", "g", "f"],
  );

  const sorted: Item[] = source.slice();
  sort(begin(sorted), end(sorted), by_key);
  assert.deepEqual(output, sorted.slice(0, 5));

  const large: number[] = new SeededRandom(1).integers(1024, 0, 1_000_000);
  const front: number[] = new Array<number>(8).fill(0);
  let calls: number = 0;
  partial_sort_copy(
    begin(large),
    end(large),
    begin(front),
    end(front),
    (x: number, y: number) => (++calls, x < y),
  );
  // THE WHOLE INPUT IS SORTED, SO THE COUNT IS THAT OF sort ON A COPY
  let expected: number = 0;
  const copied: number[] = large.slice();
  sort(begin(copied), end(copied), (x: number, y: number) => (++expected, x < y));
  assert.equal(calls, expected);
  assert.deepEqual(
    front,
    large
      .slice()
      .sort((x, y) => x - y)
      .slice(0, 8),
  );
});
