import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/replace_copy";
import { replace_copy } from "./replace_copy";

void test("copies with old values replaced, leaving the source intact", () => {
  const source: number[] = [1, 2, 1];
  const output: number[] = [0, 0, 0];
  assert.equal(
    replace_copy(begin(source), end(source), begin(output), 1, 7).index(),
    3,
  );
  assert.deepEqual(
    [source, output],
    [
      [1, 2, 1],
      [7, 2, 7],
    ],
  );
  ranges.replace_copy(source, begin(output), 2, 5);
  assert.deepEqual(output, [1, 5, 1]);
});
