import assert from "node:assert/strict";
import { test } from "vitest";

import { clamp } from "./clamp";

void test("returns the nearest bound for values outside it", () => {
  assert.equal(clamp(5, 1, 3), 3);
  assert.equal(clamp(0, 1, 3), 1);
  assert.equal(clamp(2, 1, 3), 2);
  assert.equal(
    clamp(2, 3, 1, (x: number, y: number) => x > y),
    2,
  );
});
