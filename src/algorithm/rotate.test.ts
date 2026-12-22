import assert from "node:assert/strict";
import { test } from "vitest";

import { ForwardProbe } from "../internal/test/ForwardProbe";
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

void test("rotates every length at every point by forward iterators", () => {
  for (let length: number = 0; length <= 16; ++length)
    for (let shift: number = 0; shift <= length; ++shift) {
      const values: number[] = Array.from({ length }, (_, i) => i);
      const expected: number[] = [
        ...values.slice(shift),
        ...values.slice(0, shift),
      ];
      assert.equal(
        rotate(
          new ForwardProbe(values, 0),
          new ForwardProbe(values, shift),
          new ForwardProbe(values, length),
        ).position,
        length - shift,
      );
      assert.deepEqual(values, expected);
    }
});
