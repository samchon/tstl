import assert from "node:assert/strict";
import { test } from "vitest";

import { Vector } from "../container/Vector";
import { less_equal } from "../functional/less_equal";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/nth_element";
import { nth_element } from "./nth_element";

void test("places the nth element and partitions around it", () => {
  const values: number[] = [5, 2, 5, 1, 5, 3];
  for (const order of [1, -1]) {
    const compare = (x: number, y: number): number => order * (x - y);
    const sorted: number[] = values.slice().sort(compare);
    for (let index: number = 0; index < values.length; ++index) {
      const vector: Vector<number> = new Vector([99, ...values, -99]);
      const nth = vector.nth(index + 1);
      nth_element(
        vector.nth(1),
        nth,
        vector.end().prev(),
        (x: number, y: number) => compare(x, y) < 0,
      );
      const actual: number[] = vector.data().slice(1, -1);
      assert.equal(nth.value, sorted[index]);
      assert.ok(
        actual.slice(0, index).every((x: number) => compare(x, nth.value) <= 0),
      );
      assert.ok(
        actual
          .slice(index + 1)
          .every((x: number) => compare(x, nth.value) >= 0),
      );
      assert.deepEqual([vector.front(), vector.back()], [99, -99]);
    }
  }
  const pair: number[] = [6, 1];
  ranges.nth_element(pair, begin(pair));
  assert.deepEqual(pair, [1, 6]);
  const untouched: number[] = [3, 1, 2];
  nth_element(begin(untouched), end(untouched), end(untouched));
  assert.deepEqual(untouched, [3, 1, 2]);
});

void test("stays linear with equal keys, a non-strict order or bad pivots", () => {
  const inputs: number[][] = [
    new Array<number>(64).fill(8),
    Array.from({ length: 64 }, (_, i) => i % 4),
    Array.from({ length: 2048 }, (_, i) => Math.min(i, 2048 - i)),
  ];
  for (const values of inputs) {
    const nth = begin(values).advance(values.length / 2);
    const expected: number[] = values.slice().sort((x, y) => x - y);
    let comparisons: number = 0;
    ranges.nth_element(values, nth, (x: number, y: number) => {
      ++comparisons;
      return values.length === 2048 ? x < y : less_equal(x, y);
    });
    assert.ok(comparisons <= 64 * values.length, String(comparisons));
    const pivot: number = nth.value;
    assert.equal(pivot, expected[nth.index()]);
    assert.ok(values.slice(0, nth.index()).every((x: number) => x <= pivot));
    assert.ok(values.slice(nth.index() + 1).every((x: number) => x >= pivot));
  }
});
