import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/find_first_of";
import { find_first_of } from "./find_first_of";

void test("returns the first element matching any candidate", () => {
  const values: number[] = [5, 3, 7, 1];
  const candidates: number[] = [1, 7];
  assert.equal(
    find_first_of(
      begin(values),
      end(values),
      begin(candidates),
      end(candidates),
    ).index(),
    2,
  );
  assert.ok(ranges.find_first_of(values, [9]).equals(end(values)));
  assert.equal(
    ranges
      .find_first_of(values, [4], (x: number, y: number) => x === y - 1)
      .index(),
    1,
  );
});
