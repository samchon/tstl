import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { Point2D } from "../internal/test/Point2D";
import { IComputable } from "./IComputable";
import { plus } from "./plus";

void test("adds numbers, joins strings and calls an operand's plus()", () => {
  assert.equal(plus(2, 3), 5);
  assert.equal(plus("a", "b"), "ab");
  assert.deepEqual(
    plus(new Point2D(1, 2), new Point2D(3, 4)),
    new Point2D(4, 6),
  );
});

void test("calls a method of another realm", () => {
  const foreign: Pick<IComputable<number>, "plus"> = runInNewContext(
    "({ plus: (y) => 2 + y })",
  );
  assert.equal(plus<typeof foreign, number, number>(foreign, 3), 5);
});
