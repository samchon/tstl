import assert from "node:assert/strict";
import { test } from "vitest";

import { List } from "../container/List";
import { rend } from "./rend";

void test("points before the first element of an array or a container", () => {
  const array: number[] = [1, 2];
  rend(array).prev().value = 3;
  assert.deepEqual(array, [3, 2]);

  const list: List<number> = new List([4, 5]);
  assert.equal(rend(list).base(), list.begin());
});
