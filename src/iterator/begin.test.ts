import assert from "node:assert/strict";
import { test } from "vitest";

import { List } from "../container/List";
import { begin } from "./begin";

void test("points at the first element of an array or a container", () => {
  const array: number[] = [1, 2];
  begin(array).value = 3;
  assert.deepEqual(array, [3, 2]);

  const list: List<number> = new List([4]);
  assert.equal(begin(list), list.begin());
});
