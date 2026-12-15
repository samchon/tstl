import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/find_if";
import { find_if } from "./find_if";

void test("returns the first element meeting the predicate", () => {
  const values: number[] = [1, 4, 6];
  const even = (x: number): boolean => x % 2 === 0;
  assert.equal(find_if(begin(values), end(values), even).index(), 1);
  assert.ok(
    find_if(begin(values), begin(values).next(), even).equals(
      begin(values).next(),
    ),
  );
  assert.equal(ranges.find_if(values, (x: number) => x > 4).index(), 2);
});
