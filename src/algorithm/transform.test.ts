import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/transform";
import { transform } from "./transform";

void test("writes unary and binary results in order", () => {
  const x: number[] = [1, 2, 3];
  const y: number[] = [10, 20, 30];
  const output: number[] = [0, 0, 0];
  assert.equal(
    transform(begin(x), end(x), begin(output), (v: number) => v * 2).index(),
    3,
  );
  assert.deepEqual(output, [2, 4, 6]);
  transform(
    begin(x),
    end(x),
    begin(y),
    begin(output),
    (a: number, b: number) => a + b,
  );
  assert.deepEqual(output, [11, 22, 33]);
  ranges.transform(x, begin(output), (v: number) => -v);
  assert.deepEqual(output, [-1, -2, -3]);
  ranges.transform(x, y, begin(output), (a: number, b: number) => b - a);
  assert.deepEqual(output, [9, 18, 27]);
});

void test("stops the binary ranges form at the shorter end", () => {
  const add = (x: number, y: number): number => x + y;
  const output: number[] = [0, 0, 0];
  assert.equal(
    ranges.transform([1, 2, 3], [10, 20], begin(output), add).index(),
    2,
  );
  assert.deepEqual(output, [11, 22, 0]);
  assert.equal(ranges.transform([5], [10, 20], begin(output), add).index(), 1);
  assert.deepEqual(output, [15, 22, 0]);
});
