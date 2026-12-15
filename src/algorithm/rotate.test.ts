import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/rotate";
import { rotate } from "./rotate";

void test("moves middle to the front and returns the new place of first", () => {
  for (let length: number = 0; length <= 6; ++length)
    for (let shift: number = 0; shift <= length; ++shift) {
      const values: number[] = [];
      for (let i: number = 0; i < length; ++i) values.push(i);
      const ret = rotate(
        begin(values),
        begin(values).advance(shift),
        end(values),
      );
      const expected: number[] = [];
      for (let i: number = 0; i < length; ++i)
        expected.push((i + shift) % length);
      assert.deepEqual(values, expected, length + "/" + shift);
      assert.equal(ret.index(), length - shift);
    }
  const values: number[] = [1, 2, 3];
  assert.equal(ranges.rotate(values, begin(values).next()).index(), 2);
  assert.deepEqual(values, [2, 3, 1]);
});
