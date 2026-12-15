import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/copy_n";
import { copy_n } from "./copy_n";

void test("copies the first n elements", () => {
  const source: number[] = [1, 2, 3];
  const output: number[] = [0, 0, 0];
  assert.equal(copy_n(begin(source), 2, begin(output)).index(), 2);
  assert.deepEqual(output, [1, 2, 0]);
  assert.equal(ranges.copy_n(source, 0, begin(output)).index(), 0);
});
