import assert from "node:assert/strict";
import { test } from "vitest";

import { randint } from "./randint";

void test("draws integers within both inclusive bounds", () => {
  const seen: Set<number> = new Set();
  for (let i: number = 0; i < 2_000; ++i) {
    const value: number = randint(-1, 1);
    assert.ok(Number.isInteger(value) && value >= -1 && value <= 1);
    seen.add(value);
  }
  assert.equal(seen.size, 3);
});
