import assert from "node:assert/strict";
import { test } from "vitest";

import { List } from "../container/List";
import { prev } from "./prev";

void test("moves backward one step by default or n steps", () => {
  const list: List<number> = new List([1, 2, 3]);
  assert.equal(prev(list.end()).value, 3);
  assert.equal(prev(list.end(), 3), list.begin());
  assert.equal(prev(list.begin(), -1).value, 2);
});
