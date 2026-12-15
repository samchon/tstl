import assert from "node:assert/strict";
import { test } from "vitest";

import { List } from "../container/List";
import { size } from "./size";

void test("counts the elements of an array or a container", () => {
  assert.equal(size([1, 2]), 2);
  assert.equal(size(new List([1, 2, 3])), 3);
});
