import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { Point2D } from "../internal/test/Point2D";
import { IComputable } from "./IComputable";
import { divides } from "./divides";

void test("divides numbers and calls an operand's divides()", () => {
  assert.equal(divides(7, 2), 3.5);
  assert.deepEqual(
    divides(new Point2D(8, 9), new Point2D(2, 3)),
    new Point2D(4, 3),
  );
});

void test("calls a method of another realm", () => {
  const foreign: Pick<IComputable<number>, "divides"> = runInNewContext(
    "({ divides: (y) => 2 / y })",
  );
  assert.equal(divides<typeof foreign, number, number>(foreign, 4), 0.5);
});
