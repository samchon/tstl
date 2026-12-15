import assert from "node:assert/strict";
import { test } from "vitest";

import { Point2D } from "../internal/test/Point2D";
import { multiplies } from "./multiplies";

void test("multiplies numbers and calls an operand's multiplies()", () => {
  assert.equal(multiplies(4, 3), 12);
  assert.deepEqual(
    multiplies(new Point2D(2, 3), new Point2D(4, 5)),
    new Point2D(8, 15),
  );
});
