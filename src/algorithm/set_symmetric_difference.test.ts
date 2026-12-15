import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/set_symmetric_difference";
import { set_symmetric_difference } from "./set_symmetric_difference";

void test("keeps the elements found in exactly one range", () => {
  const x: number[] = [1, 1, 2, 5];
  const y: number[] = [1, 3, 5, 6];
  const output: number[] = new Array<number>(6).fill(0);
  assert.equal(
    set_symmetric_difference(
      begin(x),
      end(x),
      begin(y),
      end(y),
      begin(output),
    ).index(),
    4,
  );
  assert.deepEqual(output.slice(0, 4), [1, 2, 3, 6]);
  assert.equal(
    ranges
      .set_symmetric_difference(
        [2],
        [3, 1],
        begin(output),
        (a: number, b: number) => a > b,
      )
      .index(),
    3,
  );
  assert.deepEqual(output.slice(0, 3), [3, 2, 1]);
  assert.equal(
    ranges.set_symmetric_difference([1, 4, 7], [4], begin(output)).index(),
    2,
  );
  assert.deepEqual(output.slice(0, 2), [1, 7]);
});
