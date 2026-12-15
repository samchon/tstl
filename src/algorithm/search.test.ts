import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/search";
import { search } from "./search";

void test("returns the first occurrence without reading past either end", () => {
  const values: number[] = [1, 2, 1, 2, 3];
  const needle: number[] = [2, 3];
  assert.equal(
    search(begin(values), end(values), begin(needle), end(needle)).index(),
    3,
  );
  const inner: number[] = [2, 1];
  assert.equal(
    search(begin(values), end(values), begin(inner), end(inner)).index(),
    1,
  );
  const tail: number[] = [3, 4];
  assert.ok(
    search(begin(values), end(values), begin(tail), end(tail)).equals(
      end(values),
    ),
  );
  const empty: number[] = [];
  assert.ok(
    search(begin(empty), end(empty), begin(needle), end(needle)).equals(
      end(empty),
    ),
  );
  assert.equal(
    search(begin(values), end(values), begin(empty), end(empty)).index(),
    0,
  );
  assert.equal(
    ranges
      .search(values, [2, 3], (x: number, y: number) => x + 1 === y)
      .index(),
    0,
  );
});
