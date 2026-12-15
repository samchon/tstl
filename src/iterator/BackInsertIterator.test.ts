import assert from "node:assert/strict";
import { test } from "vitest";

import { List } from "../container/List";
import { BackInsertIterator } from "./BackInsertIterator";

void test("stays in place and equals an inserter into the same container", () => {
  const list: List<number> = new List();
  const it: BackInsertIterator<List<number>> = new BackInsertIterator(list);
  assert.equal(it.next(), it);
  assert.equal(it.equals(new BackInsertIterator(list)), true);
  assert.equal(it.equals(new BackInsertIterator(new List())), false);
});
