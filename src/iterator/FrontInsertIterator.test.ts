import assert from "node:assert/strict";
import { test } from "vitest";

import { List } from "../container/List";
import { FrontInsertIterator } from "./FrontInsertIterator";

void test("stays in place and equals an inserter into the same container", () => {
  const list: List<number> = new List();
  const it: FrontInsertIterator<List<number>> = new FrontInsertIterator(list);
  assert.equal(it.next(), it);
  assert.equal(it.equals(new FrontInsertIterator(list)), true);
  assert.equal(it.equals(new FrontInsertIterator(new List())), false);
});
