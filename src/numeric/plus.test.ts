import assert from "node:assert/strict";
import { test } from "vitest";

import { Point2D } from "../internal/test/Point2D";
import { plus } from "./plus";

void test("adds numbers, joins strings and calls an operand's plus()", () => {
  assert.equal(plus(2, 3), 5);
  assert.equal(plus("a", "b"), "ab");
  assert.deepEqual(
    plus(new Point2D(1, 2), new Point2D(3, 4)),
    new Point2D(4, 6),
  );
});
