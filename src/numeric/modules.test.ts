import assert from "node:assert/strict";
import { test } from "vitest";

import { Point2D } from "../internal/test/Point2D";
import { modules } from "./modules";

void test("takes the remainder with the dividend's sign, or calls modules()", () => {
  assert.equal(modules(7, 3), 1);
  assert.equal(modules(-7, 3), -1);
  assert.deepEqual(
    modules(new Point2D(7, 9), new Point2D(4, 5)),
    new Point2D(3, 4),
  );
});
