import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { iter_swap } from "./iter_swap";

void test("exchanges the values two iterators point to", () => {
  const x: number[] = [1, 2];
  const y: number[] = [3];
  iter_swap(begin(x).next(), begin(y));
  assert.deepEqual([x, y], [[1, 3], [2]]);
});
