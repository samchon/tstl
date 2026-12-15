import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/copy";
import { copy } from "./copy";

void test("copies forward and returns the output end", () => {
  const source: number[] = [1, 2, 3];
  const output: number[] = [0, 0, 0, 0];
  assert.equal(
    copy(begin(source), end(source), begin(output).next()).index(),
    4,
  );
  assert.deepEqual(output, [0, 1, 2, 3]);
  assert.equal(ranges.copy([9], begin(output)).index(), 1);
  assert.deepEqual(output, [9, 1, 2, 3]);
});
