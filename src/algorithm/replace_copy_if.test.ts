import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/replace_copy_if";
import { replace_copy_if } from "./replace_copy_if";

void test("copies with matching elements replaced", () => {
  const source: number[] = [1, 2, 3];
  const output: number[] = [0, 0, 0];
  const odd = (x: number): boolean => x % 2 === 1;
  assert.equal(
    replace_copy_if(begin(source), end(source), begin(output), odd, 0).index(),
    3,
  );
  assert.deepEqual(output, [0, 2, 0]);
  ranges.replace_copy_if(source, begin(output), () => false, 0);
  assert.deepEqual(output, [1, 2, 3]);
});
