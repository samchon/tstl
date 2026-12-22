import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { List } from "../container/List";
import { rbegin } from "./rbegin";

void test("points at the last element of an array or a container", () => {
  const array: number[] = [1, 2];
  rbegin(array).value = 3;
  assert.deepEqual(array, [1, 3]);

  const list: List<number> = new List([4, 5]);
  assert.equal(rbegin(list).value, 5);
  assert.equal(rbegin(list).base(), list.end());
});

void test("points into an array of another realm", () => {
  const foreign: number[] = runInNewContext("[1, 2]");
  assert.equal(foreign instanceof Array, false);
  rbegin(foreign).value = 3;
  assert.deepEqual([...foreign], [1, 3]);
});
