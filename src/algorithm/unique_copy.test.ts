import assert from "node:assert/strict";
import { test } from "vitest";

import { back_inserter } from "../iterator/back_inserter";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/unique_copy";
import { unique_copy } from "./unique_copy";

void test("copies the first of each run into a write-only output", () => {
  const source: number[] = [1, 1, 2, 2, 1];
  const output: number[] = [];
  unique_copy(begin(source), end(source), back_inserter(output));
  assert.deepEqual(output, [1, 2, 1]);

  const target: number[] = [0, 0, 0];
  assert.equal(
    ranges
      .unique_copy(
        [2, 1, 2],
        begin(target),
        (x: number, y: number) => y - x === 1,
      )
      .index(),
    2,
  );
  assert.deepEqual(target, [2, 2, 0]);
  const empty: number[] = [];
  assert.equal(ranges.unique_copy(empty, begin(target)).index(), 0);
});

void test("calls the predicate with the element, then the last copied", () => {
  const calls: string[] = [];
  const source: number[] = [1, 2, 3];
  const output: number[] = [];
  unique_copy(
    begin(source),
    end(source),
    back_inserter(output),
    (x: number, y: number): boolean => {
      calls.push(`(${x},${y})`);
      return x === y;
    },
  );
  assert.deepEqual(calls, ["(2,1)", "(3,2)"]);
  assert.deepEqual(output, [1, 2, 3]);
});
