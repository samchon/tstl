import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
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

void test("points into an array of another realm", () => {
  const foreign: number[] = runInNewContext("[1, 2]");
  assert.equal(foreign instanceof Array, false);
  begin(foreign).value = 3;
  assert.deepEqual([...foreign], [3, 2]);
});
