import assert from "node:assert/strict";
import { test } from "vitest";

import { Vector } from "../container/Vector";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/sort";
import { sort } from "./sort";

void test("sorts within an n log n comparison budget", () => {
  const length: number = 512;
  const cases: number[][] = [
    new Array<number>(length).fill(7),
    Array.from({ length }, (_, i) => (i < length / 2 ? i : length - i)),
    Array.from({ length }, (_, i) => length - i),
    Array.from({ length }, (_, i) => (i * 7919) % 101),
  ];
  for (const values of cases) {
    const expected: number[] = values.slice().sort((x, y) => x - y);
    let comparisons: number = 0;
    sort(
      begin(values),
      end(values),
      (x: number, y: number) => (++comparisons, x < y),
    );
    assert.deepEqual(values, expected);
    assert.ok(
      comparisons <= 8 * length * Math.log2(length),
      String(comparisons),
    );
  }
});

void test("leaves the range unchanged when the comparator throws", () => {
  const values: number[] = [5, 4, 3, 2, 1];
  let comparisons: number = 0;
  assert.throws(
    () =>
      ranges.sort(values, (x: number, y: number) => {
        if (++comparisons === 11) throw new Error("comp");
        return x < y;
      }),
    { message: "comp" },
  );
  assert.deepEqual(values, [5, 4, 3, 2, 1]);
});

void test("sorts a sub-range and a reverse range", () => {
  const values: Vector<number> = new Vector([99, 3, 1, 2, -99]);
  sort(values.rbegin().next(), values.rend().prev());
  assert.deepEqual(values.toJSON(), [99, 3, 2, 1, -99]);
  const single: number[] = [1];
  ranges.sort(single);
  assert.deepEqual(single, [1]);
  const descending: number[] = [1, 3, 2];
  ranges.sort(descending, (x: number, y: number) => x > y);
  assert.deepEqual(descending, [3, 2, 1]);

  // AN END BEFORE THE START, WHICH C++ LEAVES UNDEFINED, MAKES AN EMPTY RANGE
  sort(values.end(), values.begin());
  assert.deepEqual(values.toJSON(), [99, 3, 2, 1, -99]);
});
