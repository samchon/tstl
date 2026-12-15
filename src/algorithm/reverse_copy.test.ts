import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/reverse_copy";
import { reverse_copy } from "./reverse_copy";

void test("copies the range in reverse order", () => {
  const source: number[] = [1, 2, 3];
  const output: number[] = [0, 0, 0, 0];
  assert.equal(
    reverse_copy(begin(source), end(source), begin(output)).index(),
    3,
  );
  assert.deepEqual(output, [3, 2, 1, 0]);
  ranges.reverse_copy([5, 6], begin(output));
  assert.deepEqual(output, [6, 5, 1, 0]);
});
