import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/find_if_not";
import { find_if_not } from "./find_if_not";

void test("returns the first element failing the predicate", () => {
  const values: number[] = [2, 4, 5];
  const even = (x: number): boolean => x % 2 === 0;
  assert.equal(find_if_not(begin(values), end(values), even).index(), 2);
  assert.ok(
    find_if_not(begin(values), end(values).prev(), even).equals(
      end(values).prev(),
    ),
  );
  assert.equal(ranges.find_if_not(values, even).index(), 2);
});
