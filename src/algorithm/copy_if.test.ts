import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/copy_if";
import { copy_if } from "./copy_if";

void test("copies only the elements meeting the predicate", () => {
  const source: number[] = [1, 2, 3, 4];
  const output: number[] = [0, 0, 0];
  const even = (x: number): boolean => x % 2 === 0;
  assert.equal(
    copy_if(begin(source), end(source), begin(output), even).index(),
    2,
  );
  assert.deepEqual(output, [2, 4, 0]);
  assert.equal(
    ranges.copy_if(source, begin(output), (x: number) => x > 3).index(),
    1,
  );
  assert.deepEqual(output, [4, 4, 0]);
});
