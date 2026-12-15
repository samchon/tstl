import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/rotate_copy";
import { rotate_copy } from "./rotate_copy";

void test("copies the range rotated about middle", () => {
  const source: number[] = [1, 2, 3, 4];
  const output: number[] = [0, 0, 0, 0];
  assert.equal(
    rotate_copy(
      begin(source),
      begin(source).advance(1),
      end(source),
      begin(output),
    ).index(),
    4,
  );
  assert.deepEqual(output, [2, 3, 4, 1]);
  ranges.rotate_copy(source, begin(source).advance(3), begin(output));
  assert.deepEqual(output, [4, 1, 2, 3]);
});
