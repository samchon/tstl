import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/is_heap_until";
import { is_heap_until } from "./is_heap_until";

void test("returns the first element larger than its parent", () => {
  const cases: [number[], number][] = [
    [[1, 5, 3], 1],
    [[9, 5, 4, 6], 3],
    [[5, 3, 4, 1, 2, 9], 5],
    [[9, 5, 4, 1, 2, 3], 6],
    [[], 0],
    [[7], 1],
  ];
  for (const [values, index] of cases)
    assert.equal(
      is_heap_until(begin(values), end(values)).index(),
      index,
      String(values),
    );
  assert.equal(
    ranges.is_heap_until([1, 2, 0], (x: number, y: number) => x > y).index(),
    2,
  );
});
