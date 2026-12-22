import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { Point2D } from "../internal/test/Point2D";
import { IComputable } from "./IComputable";
import { minus } from "./minus";

void test("subtracts numbers and calls an operand's minus()", () => {
  assert.equal(minus(5, 3), 2);
  assert.deepEqual(
    minus(new Point2D(5, 5), new Point2D(1, 2)),
    new Point2D(4, 3),
  );
});

void test("calls a method of another realm", () => {
  const foreign: Pick<IComputable<number>, "minus"> = runInNewContext(
    "({ minus: (y) => 2 - y })",
  );
  assert.equal(minus<typeof foreign, number, number>(foreign, 3), -1);
});
