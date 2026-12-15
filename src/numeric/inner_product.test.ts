import assert from "node:assert/strict";
import { test } from "vitest";

import { Point2D } from "../internal/test/Point2D";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/numeric/inner_product";
import { inner_product } from "./inner_product";
import { minus } from "./minus";
import { plus } from "./plus";

void test("sums the pairwise products, or applies the given operations", () => {
  const x: number[] = [1, 2, 3];
  const y: number[] = [4, 5, 6];
  assert.equal(inner_product(begin(x), end(x), begin(y), 1), 33);
  assert.equal(inner_product(begin(x), end(x), begin(y), 0, plus, minus), -9);
  assert.equal(ranges.inner_product(x, y, 0), 32);

  const points: Point2D[] = [new Point2D(1, 2), new Point2D(3, 4)];
  assert.deepEqual(
    ranges.inner_product(points, points, new Point2D(0, 0)),
    new Point2D(10, 20),
  );
});
