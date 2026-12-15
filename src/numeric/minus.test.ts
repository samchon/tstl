import assert from "node:assert/strict";
import { test } from "vitest";

import { Point2D } from "../internal/test/Point2D";
import { minus } from "./minus";

void test("subtracts numbers and calls an operand's minus()", () => {
  assert.equal(minus(5, 3), 2);
  assert.deepEqual(
    minus(new Point2D(5, 5), new Point2D(1, 2)),
    new Point2D(4, 3),
  );
});
