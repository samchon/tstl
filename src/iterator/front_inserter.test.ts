import assert from "node:assert/strict";
import { test } from "vitest";

import { copy } from "../algorithm/copy";
import { List } from "../container/List";
import { begin } from "./begin";
import { end } from "./end";
import { front_inserter } from "./front_inserter";

void test("prepends to a container, reversing the input", () => {
  const source: number[] = [1, 2];
  const list: List<number> = new List([0]);
  copy(begin(source), end(source), front_inserter(list));
  assert.deepEqual([...list], [2, 1, 0]);
});
