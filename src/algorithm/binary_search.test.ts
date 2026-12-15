import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/binary_search";
import { binary_search } from "./binary_search";

void test("reports whether an equivalent element exists", () => {
  const values: number[] = [1, 3, 5];
  assert.equal(binary_search(begin(values), end(values), 3), true);
  assert.equal(binary_search(begin(values), end(values), 4), false);
  assert.equal(binary_search(begin(values), end(values), 9), false);
  assert.equal(
    ranges.binary_search([5, 3, 1], 1, (x: number, y: number) => x > y),
    true,
  );
});
