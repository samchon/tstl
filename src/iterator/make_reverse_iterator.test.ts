import assert from "node:assert/strict";
import { test } from "vitest";

import { List } from "../container/List";
import { make_reverse_iterator } from "./make_reverse_iterator";

void test("reverses an iterator onto the element before it", () => {
  const list: List<number> = new List([1, 2, 3]);
  const it: List.ReverseIterator<number> = make_reverse_iterator(
    list.end().prev(),
  );
  assert.equal(it.value, 2);
  assert.equal(it.base(), list.end().prev());
});
