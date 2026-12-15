import assert from "node:assert/strict";
import { test } from "vitest";

import { List } from "../container/List";
import { InsertIterator } from "./InsertIterator";

void test("equals an inserter at the same position", () => {
  const list: List<number> = new List([1]);
  const it = new InsertIterator(list, list.end());
  assert.equal(it.next(), it);
  assert.equal(it.equals(new InsertIterator(list, list.end())), true);
  assert.equal(it.equals(new InsertIterator(list, list.begin())), false);
});
