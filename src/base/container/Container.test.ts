import assert from "node:assert/strict";
import { test } from "vitest";

import { List } from "../../container/List";

void test("resumes a partly consumed for-of iterator where it stopped", () => {
  const list = new List([1, 2, 3]);
  const iterator = list[Symbol.iterator]();

  assert.deepEqual(iterator.next(), { done: false, value: 1 });
  assert.deepEqual([...iterator], [2, 3]);
  assert.deepEqual(iterator.next(), { done: true, value: undefined });
});
