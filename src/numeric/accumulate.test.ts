import assert from "node:assert/strict";
import { test } from "vitest";

import { Point2D } from "../internal/test/Point2D";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/numeric/accumulate";
import { accumulate } from "./accumulate";
import { multiplies } from "./multiplies";

void test("folds the range into the initial value, by plus by default", () => {
  const values: number[] = [1, 2, 3];
  assert.equal(accumulate(begin(values), end(values), 10), 16);
  assert.equal(accumulate(begin(values), end(values), 2, multiplies), 12);
  assert.equal(accumulate(end(values), end(values), 10), 10);
  assert.equal(ranges.accumulate(values, 0), 6);

  const points: Point2D[] = [new Point2D(1, 2), new Point2D(3, 4)];
  assert.deepEqual(
    ranges.accumulate(points, new Point2D(0, 1)),
    new Point2D(4, 7),
  );
});
