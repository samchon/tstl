import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/reverse";
import { reverse } from "./reverse";

void test("reverses ranges of even and odd length in place", () => {
  const values: number[] = [1, 2, 3, 4];
  reverse(begin(values), end(values));
  assert.deepEqual(values, [4, 3, 2, 1]);
  const odd: number[] = [1, 2, 3];
  ranges.reverse(odd);
  assert.deepEqual(odd, [3, 2, 1]);
});

void test("swaps only while equals() returns false", () => {
  // AN UNTYPED ITERATOR WHOSE equals() RETURNS 1 OR 0
  class Position {
    public constructor(
      private readonly data_: number[],
      private readonly index_: number,
    ) {}
    public get value(): number {
      return this.data_[this.index_];
    }
    public set value(val: number) {
      this.data_[this.index_] = val;
    }
    public prev(): Position {
      return new Position(this.data_, this.index_ - 1);
    }
    public next(): Position {
      return new Position(this.data_, this.index_ + 1);
    }
    public equals(obj: Position): boolean {
      return (this.index_ === obj.index_ ? 1 : 0) as unknown as boolean;
    }
  }
  const values: number[] = [1, 2, 3];
  reverse(new Position(values, 0), new Position(values, 3));
  assert.deepEqual(values, [1, 2, 3]);
});
