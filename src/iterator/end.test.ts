import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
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

void test("points past an array of another realm", () => {
  const foreign: number[] = runInNewContext("[1, 2]");
  assert.equal(foreign instanceof Array, false);
  end(foreign).prev().value = 3;
  assert.deepEqual([...foreign], [1, 3]);
});
