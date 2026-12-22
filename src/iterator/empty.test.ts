import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { List } from "../container/List";
import { empty } from "./empty";

void test("tells whether an array or a container has no element", () => {
  assert.equal(empty([]), true);
  assert.equal(empty([1]), false);
  assert.equal(empty(new List<number>()), true);
  assert.equal(empty(new List([1])), false);
});

void test("inspects an array of another realm", () => {
  const foreign: number[] = runInNewContext("[1]");
  assert.equal(foreign instanceof Array, false);
  assert.equal(empty(foreign), false);
  foreign.pop();
  assert.equal(empty(foreign), true);
});
