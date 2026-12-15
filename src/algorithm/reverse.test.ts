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
  ranges.reverse(values.slice(0, 3));
  const odd: number[] = [1, 2, 3];
  ranges.reverse(odd);
  assert.deepEqual(odd, [3, 2, 1]);
});
