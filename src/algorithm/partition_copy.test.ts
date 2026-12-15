import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/partition_copy";
import { partition_copy } from "./partition_copy";

void test("copies matching and other elements to separate outputs", () => {
  const source: number[] = [1, 2, 3, 4, 5];
  const yes: number[] = [0, 0, 0];
  const no: number[] = [0, 0, 0];
  const ends = partition_copy(
    begin(source),
    end(source),
    begin(yes),
    begin(no),
    (x: number) => x % 2 === 1,
  );
  assert.deepEqual([ends.first.index(), ends.second.index()], [3, 2]);
  assert.deepEqual(
    [yes, no],
    [
      [1, 3, 5],
      [2, 4, 0],
    ],
  );
  const flags = ranges.partition_copy([7], begin(yes), begin(no), () => false);
  assert.deepEqual(
    [flags.first.index(), flags.second.index(), no[0]],
    [0, 1, 7],
  );
});
