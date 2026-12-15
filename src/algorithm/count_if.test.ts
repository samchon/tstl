import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/count_if";
import { count_if } from "./count_if";

void test("counts elements meeting the predicate", () => {
  const values: number[] = [1, 2, 3, 4, 6];
  const even = (x: number): boolean => x % 2 === 0;
  assert.equal(count_if(begin(values), end(values), even), 3);
  assert.equal(count_if(begin(values), begin(values), even), 0);
  assert.equal(
    ranges.count_if(values, (x: number) => x > 3),
    2,
  );
});
