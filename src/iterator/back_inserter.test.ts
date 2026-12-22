import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { copy } from "../algorithm/copy";
import { List } from "../container/List";
import { back_inserter } from "./back_inserter";
import { begin } from "./begin";
import { end } from "./end";

void test("appends to an array or a container", () => {
  const source: number[] = [1, 2];
  const array: number[] = [0];
  copy(begin(source), end(source), back_inserter(array));
  assert.deepEqual(array, [0, 1, 2]);

  const list: List<number> = new List([0]);
  copy(begin(source), end(source), back_inserter(list));
  assert.deepEqual([...list], [0, 1, 2]);
});

void test("appends to an array of another realm", () => {
  const foreign: number[] = runInNewContext("[0]");
  assert.equal(foreign instanceof Array, false);
  const source: number[] = [1, 2];
  copy(begin(source), end(source), back_inserter(foreign));
  assert.deepEqual([...foreign], [0, 1, 2]);
});
