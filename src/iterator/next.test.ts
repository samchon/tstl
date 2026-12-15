import assert from "node:assert/strict";
import { test } from "vitest";

import { List } from "../container/List";
import { next } from "./next";

void test("moves forward one step by default or n steps", () => {
  const list: List<number> = new List([1, 2, 3]);
  assert.equal(next(list.begin()).value, 2);
  assert.equal(next(list.begin(), 3), list.end());
  assert.equal(next(list.end(), -1).value, 3);
});
