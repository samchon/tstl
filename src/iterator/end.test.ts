import assert from "node:assert/strict";
import { test } from "vitest";

import { List } from "../container/List";
import { end } from "./end";

void test("points past the last element of an array or a container", () => {
  const array: number[] = [1, 2];
  end(array).prev().value = 3;
  assert.deepEqual(array, [1, 3]);
  assert.equal(end(array).index(), 2);

  const list: List<number> = new List([4]);
  assert.equal(end(list), list.end());
});
