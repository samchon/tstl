import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/remove_copy_if";
import { remove_copy_if } from "./remove_copy_if";

void test("copies every element failing the predicate", () => {
  const source: number[] = [1, 2, 3, 4];
  const output: number[] = [0, 0, 0];
  const even = (x: number): boolean => x % 2 === 0;
  assert.equal(
    remove_copy_if(begin(source), end(source), begin(output), even).index(),
    2,
  );
  assert.deepEqual(output, [1, 3, 0]);
  assert.equal(
    ranges.remove_copy_if(source, begin(output), () => true).index(),
    0,
  );
});
