import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/remove_copy";
import { remove_copy } from "./remove_copy";

void test("copies every element not equal to the value", () => {
  const source: number[] = [1, 2, 1, 3];
  const output: number[] = [0, 0, 0];
  assert.equal(
    remove_copy(begin(source), end(source), begin(output), 1).index(),
    2,
  );
  assert.deepEqual(output, [2, 3, 0]);
  const wide: number[] = [0, 0, 0, 0];
  assert.equal(ranges.remove_copy(source, begin(wide), 9).index(), 4);
  assert.deepEqual(wide, source);
});
