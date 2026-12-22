import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { List } from "../container/List";
import { size } from "./size";

void test("counts the elements of an array or a container", () => {
  assert.equal(size([1, 2]), 2);
  assert.equal(size(new List([1, 2, 3])), 3);
});

void test("counts the elements of an array of another realm", () => {
  const foreign: number[] = runInNewContext("[1, 2, 3]");
  assert.equal(foreign instanceof Array, false);
  assert.equal(size(foreign), 3);
});
