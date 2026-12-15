import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/search_n";
import { search_n } from "./search_n";

void test("returns the start of the first run of n matching elements", () => {
  const values: number[] = [7, 1, 7, 7, 1, 7, 7, 7];
  assert.equal(search_n(begin(values), end(values), 3, 7).index(), 5);
  assert.equal(search_n(begin(values), end(values), 0, 7).index(), 0);
  assert.ok(search_n(begin(values), end(values), 9, 7).equals(end(values)));
  assert.ok(search_n(begin(values), end(values), 4, 7).equals(end(values)));
  assert.equal(
    ranges.search_n(values, 2, 6, (x: number, y: number) => x > y).index(),
    2,
  );
});
