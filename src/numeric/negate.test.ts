import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { Point2D } from "../internal/test/Point2D";
import { INegatable } from "./INegatable";
import { negate } from "./negate";

void test("negates numbers and calls an operand's negate()", () => {
  assert.equal(negate(3), -3);
  assert.deepEqual(negate(new Point2D(1, -2)), new Point2D(-1, 2));
});

void test("calls a method of another realm", () => {
  const foreign: INegatable<number> = runInNewContext("({ negate: () => 7 })");
  assert.equal(negate<INegatable<number>, number>(foreign), 7);
});
