import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { Point2D } from "../internal/test/Point2D";
import { IComputable } from "./IComputable";
import { multiplies } from "./multiplies";

void test("multiplies numbers and calls an operand's multiplies()", () => {
  assert.equal(multiplies(4, 3), 12);
  assert.deepEqual(
    multiplies(new Point2D(2, 3), new Point2D(4, 5)),
    new Point2D(8, 15),
  );
});

void test("calls a method of another realm", () => {
  const foreign: Pick<IComputable<number>, "multiplies"> = runInNewContext(
    "({ multiplies: (y) => 2 * y })",
  );
  assert.equal(multiplies<typeof foreign, number, number>(foreign, 3), 6);
});
