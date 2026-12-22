import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { Point2D } from "../internal/test/Point2D";
import { IComputable } from "./IComputable";
import { modules } from "./modules";

void test("takes the remainder with the dividend's sign, or calls modules()", () => {
  assert.equal(modules(7, 3), 1);
  assert.equal(modules(-7, 3), -1);
  assert.deepEqual(
    modules(new Point2D(7, 9), new Point2D(4, 5)),
    new Point2D(3, 4),
  );
});

void test("calls a method of another realm", () => {
  const foreign: Pick<IComputable<number>, "modules"> = runInNewContext(
    "({ modules: (y) => 2 % y })",
  );
  assert.equal(modules<typeof foreign, number, number>(foreign, 3), 2);
});
